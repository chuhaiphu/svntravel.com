import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  VISIBILITY,
  generateSlug,
  type ArticleFilterRequest,
  type ArticleKind,
  type ArticleLikeResponse,
  type ArticlePublicResponse,
  type ArticleResponse,
  type ArticleViewResponse,
  type CreateArticleRequest,
  type PaginatedResponse,
  type PublicArticleFilterRequest,
  type ReplaceArticleCategoriesRequest,
  type UpdateArticleRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, type PermissionAction } from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import {
  ArticleCategoryNotFoundException,
  ArticleNotFoundException,
  ArticleSlugTakenException,
} from '#src/_common/exceptions/article.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import { UserNotFoundException } from '#src/_common/exceptions/user.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateDescendantIdList } from '#src/_common/utils/generator/generate-descendant-id-list.js';
import { generateMediaKeyList } from '#src/_common/utils/generator/generate-media-key-list.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { generateCalendarDate } from '#src/_common/utils/generator/string-generator/generate-calendar-date.js';
import { isArticleActionAllowed } from '#src/_common/utils/predicate/is-article-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { toMediaKeyField } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import type { ArticleListParam } from '../article.interface.js';
import { toArticlePublicResponse, toArticleResponse } from '../article.mapper.js';
import { ArticleCategoryRepository } from '../repositories/article-category.repository.js';
import type { ArticlePayload } from '../repositories/article.payload.js';
import { ArticleRepository } from '../repositories/article.repository.js';

const DEFAULT_PAGE = 1;

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly articleCategoryRepository: ArticleCategoryRepository,
    private readonly transactionService: TransactionService,
    private readonly mediaRepository: MediaRepository,
    private readonly userRepository: UserRepository,
    private readonly storageService: StorageService,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  async findPublicList(
    publicArticleFilterRequest: PublicArticleFilterRequest,
  ): Promise<PaginatedResponse<ArticlePublicResponse>> {
    const articlePage = await this.listArticles({
      filter: {
        ...publicArticleFilterRequest,
        sortBy: publicArticleFilterRequest.sortBy ?? 'createdAt',
      },
      visibilityLock: VISIBILITY.PUBLIC,
    });

    return {
      ...articlePage,
      items: articlePage.items.map((article) =>
        toArticlePublicResponse(article, this.storageService),
      ),
    };
  }

  async findPublicDetailBySlug(
    kind: ArticleKind,
    slug: string,
  ): Promise<ArticlePublicResponse> {
    const article = await this.articleRepository.findDetailBySlug(
      kind,
      slug,
      VISIBILITY.PUBLIC,
    );
    if (!article) throw new ArticleNotFoundException();

    return toArticlePublicResponse(article, this.storageService);
  }

  async findAll(
    actor: Actor,
    articleFilterRequest: ArticleFilterRequest,
  ): Promise<PaginatedResponse<ArticleResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isArticleActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      articleFilterRequest.kind,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const articlePage = await this.listArticles({ filter: articleFilterRequest });

    return {
      ...articlePage,
      items: articlePage.items.map((article) =>
        toArticleResponse(article, this.storageService),
      ),
    };
  }

  async findOne(articleId: string, actor: Actor): Promise<ArticleResponse> {
    const loadedArticle = await this.articleRepository.findDetail(articleId);
    if (!loadedArticle) throw new ArticleNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isArticleActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      loadedArticle.kind,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return toArticleResponse(loadedArticle, this.storageService);
  }

  async create(
    actor: Actor,
    createArticleRequest: CreateArticleRequest,
  ): Promise<ArticleResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isArticleActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      createArticleRequest.kind,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const { mainImageUrl, content, ...plainField } = createArticleRequest;
    const mediaKeyField = toMediaKeyField({ mainImageUrl, content }, this.storageService);
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const slug =
      createArticleRequest.slug ??
      (await this.buildAvailableSlug(createArticleRequest.kind, createArticleRequest.title));

    const authorUserId = actor.kind === ACTOR_KIND.USER ? actor.userId : null;
    try {
      const article = await this.articleRepository.create(
        { ...plainField, ...mediaKeyField, slug },
        authorUserId,
      );

      return toArticleResponse(article, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) {
        throw new ArticleSlugTakenException();
      }
      throw error;
    }
  }

  async update(
    articleId: string,
    actor: Actor,
    updateArticleRequest: UpdateArticleRequest,
  ): Promise<ArticleResponse> {
    const current = await this.authorizeArticleWrite(
      articleId,
      actor,
      PERMISSION_ACTION.UPDATE,
    );

    const { mainImageUrl, additionalMedia, content, ...plainField } = updateArticleRequest;
    const mediaKeyField = toMediaKeyField(
      { mainImageUrl, additionalMedia, content },
      this.storageService,
    );
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const { authorUserId } = updateArticleRequest;
    if (authorUserId !== undefined && authorUserId !== current.author?.id) {
      const author = await this.userRepository.findState(authorUserId);
      if (!author) throw new UserNotFoundException();
    }

    try {
      const article = await this.articleRepository.update(articleId, {
        ...plainField,
        ...mediaKeyField,
      });

      return toArticleResponse(article, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) {
        throw new ArticleSlugTakenException();
      }
      throw error;
    }
  }

  async replaceCategories(
    articleId: string,
    actor: Actor,
    replaceArticleCategoriesRequest: ReplaceArticleCategoriesRequest,
  ): Promise<ArticleResponse> {
    const article = await this.authorizeArticleWrite(
      articleId,
      actor,
      PERMISSION_ACTION.UPDATE,
    );

    const articleCategoryIdList = [
      ...new Set(replaceArticleCategoriesRequest.articleCategoryIdList),
    ];
    const existingIdList = await this.articleCategoryRepository.findExistingIds(
      article.kind,
      articleCategoryIdList,
    );

    if (existingIdList.length !== articleCategoryIdList.length) {
      throw new ArticleCategoryNotFoundException();
    }

    await this.transactionService.run(() =>
      this.articleRepository.replaceCategories(articleId, articleCategoryIdList),
    );

    const replacedArticle = await this.findArticleOrThrow(articleId);

    return toArticleResponse(replacedArticle, this.storageService);
  }

  async remove(articleId: string, actor: Actor): Promise<void> {
    await this.authorizeArticleWrite(articleId, actor, PERMISSION_ACTION.DELETE);

    await this.articleRepository.remove(articleId);
  }

  async registerView(articleId: string, ipAddress: string): Promise<ArticleViewResponse> {
    await this.findPublicArticleOrThrow(articleId);

    const viewedAt = new Date();
    const viewDate = generateCalendarDate(viewedAt);
    const views = await this.transactionService.run(() =>
      this.articleRepository.createView(articleId, ipAddress, viewedAt, viewDate),
    );

    return { views };
  }

  async findLike(articleId: string, visitorId: string): Promise<ArticleLikeResponse> {
    const article = await this.findPublicArticleOrThrow(articleId);
    const liked = await this.articleRepository.hasLiked(articleId, visitorId);

    return { liked, likes: article.likes };
  }

  async like(articleId: string, visitorId: string): Promise<ArticleLikeResponse> {
    await this.findPublicArticleOrThrow(articleId);

    const likes = await this.transactionService.run(() =>
      this.articleRepository.createLike(articleId, visitorId),
    );

    return { liked: true, likes };
  }

  async unlike(articleId: string, visitorId: string): Promise<ArticleLikeResponse> {
    await this.findPublicArticleOrThrow(articleId);

    const likes = await this.transactionService.run(() =>
      this.articleRepository.removeLike(articleId, visitorId),
    );

    return { liked: false, likes };
  }

  private async findPublicArticleOrThrow(articleId: string): Promise<ArticlePayload> {
    const article = await this.articleRepository.findDetail(articleId);
    if (!article || article.visibility !== VISIBILITY.PUBLIC) {
      throw new ArticleNotFoundException();
    }

    return article;
  }

  private async listArticles(
    articleListParam: ArticleListParam,
  ): Promise<PaginatedResponse<ArticlePayload>> {
    const page = articleListParam.filter.page ?? DEFAULT_PAGE;
    const limit = articleListParam.filter.limit ?? PAGE_SIZE_DEFAULT;
    const scopedArticleListParam: ArticleListParam = {
      ...articleListParam,
      articleCategoryIdList: await this.findArticleCategoryIdList(articleListParam.filter),
    };

    const [total, articleList] = await Promise.all([
      this.articleRepository.count(scopedArticleListParam),
      this.articleRepository.findAll(scopedArticleListParam, page, limit),
    ]);

    return { items: articleList, meta: generatePaginationMeta(page, limit, total) };
  }

  private async findArticleCategoryIdList(
    articleFilterRequest: ArticleFilterRequest,
  ): Promise<string[] | undefined> {
    const { kind, articleCategoryId } = articleFilterRequest;
    if (!articleCategoryId) return undefined;

    const linkList = await this.articleCategoryRepository.findAllLinks(kind);

    return [articleCategoryId, ...generateDescendantIdList(linkList, articleCategoryId)];
  }

  private async buildAvailableSlug(kind: ArticleKind, title: string): Promise<string> {
    const baseSlug = generateSlug(title);
    let candidateSlug = baseSlug;

    for (
      let suffix = 2;
      await this.articleRepository.isSlugTaken(kind, candidateSlug);
      suffix += 1
    ) {
      candidateSlug = `${baseSlug}-${suffix}`;
    }

    return candidateSlug;
  }

  private async authorizeArticleWrite(
    articleId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<ArticlePayload> {
    const loadedArticle = await this.articleRepository.findDetail(articleId);
    if (!loadedArticle) throw new ArticleNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isArticleActionAllowed(access, action, loadedArticle.kind);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedArticle;
  }

  private async findArticleOrThrow(articleId: string): Promise<ArticlePayload> {
    const article = await this.articleRepository.findDetail(articleId);
    if (!article) throw new ArticleNotFoundException();

    return article;
  }
}
