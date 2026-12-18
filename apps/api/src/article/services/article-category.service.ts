import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  generateSlug,
  type ArticleCategoryResponse,
  type ArticleKind,
  type CreateArticleCategoryRequest,
  type UpdateArticleCategoryRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, type PermissionAction } from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { VIOLATION_LIST_LIMIT } from '#src/_common/constants/error.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import {
  ArticleCategoryCycleException,
  ArticleCategoryHasChildrenException,
  ArticleCategoryNotFoundException,
  ArticleCategorySlugTakenException,
} from '#src/_common/exceptions/article.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateAncestorIdList } from '#src/_common/utils/generator/generate-ancestor-id-list.js';
import { generateMediaKeyList } from '#src/_common/utils/generator/generate-media-key-list.js';
import { isArticleActionAllowed } from '#src/_common/utils/predicate/is-article-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { toMediaKeyField } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import { toArticleCategoryResponse } from '../article.mapper.js';
import type { ArticleCategoryPayload } from '../repositories/article-category.payload.js';
import { ArticleCategoryRepository } from '../repositories/article-category.repository.js';

@Injectable()
export class ArticleCategoryService {
  constructor(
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

  async findPublicList(kind: ArticleKind): Promise<ArticleCategoryResponse[]> {
    const articleCategoryList = await this.articleCategoryRepository.findAll(kind);

    return articleCategoryList.map((articleCategory) =>
      toArticleCategoryResponse(articleCategory, this.storageService),
    );
  }

  async findPublicDetailBySlug(
    kind: ArticleKind,
    slug: string,
  ): Promise<ArticleCategoryResponse> {
    const category = await this.articleCategoryRepository.findDetailBySlug(kind, slug);
    if (!category) throw new ArticleCategoryNotFoundException();

    return toArticleCategoryResponse(category, this.storageService);
  }

  async create(
    actor: Actor,
    createArticleCategoryRequest: CreateArticleCategoryRequest,
  ): Promise<ArticleCategoryResponse> {
    const { kind, parentId, position } = createArticleCategoryRequest;

    const access = await this.findAccess(actor);
    const isActionAllowed = isArticleActionAllowed(access, PERMISSION_ACTION.CREATE, kind);
    if (!isActionAllowed) throw new AccessDeniedException();

    const targetParentId = parentId ?? null;

    if (targetParentId) {
      const parent = await this.articleCategoryRepository.findDetail(targetParentId);
      if (parent?.kind !== kind) throw new ArticleCategoryNotFoundException();
    }

    const { mainImageUrl, content, ...plainField } = createArticleCategoryRequest;
    const mediaKeyField = toMediaKeyField({ mainImageUrl, content }, this.storageService);
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const slug =
      createArticleCategoryRequest.slug ??
      (await this.buildAvailableSlug(kind, createArticleCategoryRequest.title));

    try {
      const articleCategory = await this.transactionService.run(async () => {
        const greatest = await this.articleCategoryRepository.findMaxPosition(
          kind,
          targetParentId,
        );
        const ceiling = greatest + 1;
        const targetPosition = Math.min(position ?? ceiling, ceiling);

        const created = await this.articleCategoryRepository.create(
          { ...plainField, ...mediaKeyField, slug },
          targetParentId,
          ceiling,
        );
        if (targetPosition === ceiling) return created;

        await this.articleCategoryRepository.move(created.id, targetParentId, targetPosition);

        const placed = await this.articleCategoryRepository.findDetail(created.id);
        if (!placed) throw new ArticleCategoryNotFoundException();

        return placed;
      });

      return toArticleCategoryResponse(articleCategory, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) {
        throw new ArticleCategorySlugTakenException();
      }
      throw error;
    }
  }

  async update(
    articleCategoryId: string,
    actor: Actor,
    updateArticleCategoryRequest: UpdateArticleCategoryRequest,
  ): Promise<ArticleCategoryResponse> {
    const current = await this.authorizeArticleCategoryWrite(
      articleCategoryId,
      actor,
      PERMISSION_ACTION.UPDATE,
    );

    const { parentId, position, mainImageUrl, additionalMedia, content, ...plainField } =
      updateArticleCategoryRequest;
    const mediaKeyField = toMediaKeyField(
      { mainImageUrl, additionalMedia, content },
      this.storageService,
    );
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();
    const nextParentId = parentId === undefined ? current.parentId : parentId;
    const isMoving =
      nextParentId !== current.parentId ||
      (position !== undefined && position !== current.position);

    if (isMoving && nextParentId) {
      await this.assertNoCycle(current.kind, articleCategoryId, nextParentId);
    }

    try {
      const articleCategory = await this.transactionService.run(async () => {
        if (isMoving) {
          const isSameParent = nextParentId === current.parentId;
          const greatest = await this.articleCategoryRepository.findMaxPosition(
            current.kind,
            nextParentId,
          );
          const ceiling = isSameParent ? greatest : greatest + 1;
          const targetPosition = Math.min(position ?? ceiling, ceiling);

          await this.articleCategoryRepository.move(
            articleCategoryId,
            nextParentId,
            targetPosition,
          );
        }

        return await this.articleCategoryRepository.update(articleCategoryId, {
          ...plainField,
          ...mediaKeyField,
        });
      });

      return toArticleCategoryResponse(articleCategory, this.storageService);
    } catch (error) {
      if (
        error instanceof UniqueConstraintViolationError &&
        updateArticleCategoryRequest.slug !== undefined
      ) {
        throw new ArticleCategorySlugTakenException();
      }
      throw error;
    }
  }

  async remove(articleCategoryId: string, actor: Actor): Promise<void> {
    await this.authorizeArticleCategoryWrite(
      articleCategoryId,
      actor,
      PERMISSION_ACTION.DELETE,
    );

    const violationTotal =
      await this.articleCategoryRepository.countChildren(articleCategoryId);
    if (violationTotal > 0) {
      const violationList = await this.articleCategoryRepository.findChildren(
        articleCategoryId,
        VIOLATION_LIST_LIMIT,
      );
      throw new ArticleCategoryHasChildrenException({ violationList, violationTotal });
    }

    await this.transactionService.run(() =>
      this.articleCategoryRepository.remove(articleCategoryId),
    );
  }

  private async buildAvailableSlug(kind: ArticleKind, title: string): Promise<string> {
    const baseSlug = generateSlug(title);
    let candidateSlug = baseSlug;

    for (
      let suffix = 2;
      await this.articleCategoryRepository.isSlugTaken(kind, candidateSlug);
      suffix += 1
    ) {
      candidateSlug = `${baseSlug}-${suffix}`;
    }

    return candidateSlug;
  }

  private async assertNoCycle(
    kind: ArticleKind,
    articleCategoryId: string,
    nextParentId: string,
  ): Promise<void> {
    if (nextParentId === articleCategoryId) throw new ArticleCategoryCycleException();

    const linkList = await this.articleCategoryRepository.findAllLinks(kind);
    if (generateAncestorIdList(linkList, nextParentId).includes(articleCategoryId)) {
      throw new ArticleCategoryCycleException();
    }

    if (!linkList.some((link) => link.id === nextParentId)) {
      throw new ArticleCategoryNotFoundException();
    }
  }

  private async authorizeArticleCategoryWrite(
    articleCategoryId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<ArticleCategoryPayload> {
    const loadedCategory = await this.articleCategoryRepository.findDetail(articleCategoryId);
    if (!loadedCategory) throw new ArticleCategoryNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isArticleActionAllowed(access, action, loadedCategory.kind);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedCategory;
  }
}
