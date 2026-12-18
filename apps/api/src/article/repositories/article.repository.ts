import type { ArticleKind, ErrorViolation } from '@svntravel/contract';

import type {
  ArticleListParam,
  CreateArticleRecordInput,
  UpdateArticleRecordInput,
} from '../article.interface.js';
import type { ArticlePayload } from './article.payload.js';

export abstract class ArticleRepository {
  abstract count(articleListParam: ArticleListParam): Promise<number>;

  abstract findAll(
    articleListParam: ArticleListParam,
    page: number,
    limit: number,
  ): Promise<ArticlePayload[]>;

  abstract findDetail(articleId: string): Promise<ArticlePayload | null>;

  abstract findDetailBySlug(
    kind: ArticleKind,
    slug: string,
    visibility?: string,
  ): Promise<ArticlePayload | null>;

  abstract isSlugTaken(kind: ArticleKind, slug: string): Promise<boolean>;

  abstract create(
    createArticleRecordInput: CreateArticleRecordInput,
    authorUserId: string | null,
  ): Promise<ArticlePayload>;

  abstract update(
    articleId: string,
    updateArticleRecordInput: UpdateArticleRecordInput,
  ): Promise<ArticlePayload>;

  abstract remove(articleId: string): Promise<void>;

  abstract replaceCategories(articleId: string, articleCategoryIdList: string[]): Promise<void>;

  abstract createView(
    articleId: string,
    ipAddress: string,
    viewedAt: Date,
    viewDate: string,
  ): Promise<number>;

  abstract hasLiked(articleId: string, visitorId: string): Promise<boolean>;

  abstract createLike(articleId: string, visitorId: string): Promise<number>;

  abstract removeLike(articleId: string, visitorId: string): Promise<number>;

  abstract countByMediaKey(mediaKey: string): Promise<number>;

  abstract findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]>;
}
