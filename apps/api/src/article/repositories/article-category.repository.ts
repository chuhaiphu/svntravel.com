import type { ArticleKind, ErrorViolation } from '@svntravel/contract';

import type { TreeLink } from '#src/_common/utils/generator/generate-ancestor-id-list.js';

import type {
  CreateArticleCategoryRecordInput,
  UpdateArticleCategoryRecordInput,
} from '../article.interface.js';
import type { ArticleCategoryPayload } from './article-category.payload.js';

export abstract class ArticleCategoryRepository {
  abstract findAll(kind: ArticleKind): Promise<ArticleCategoryPayload[]>;

  abstract findDetail(articleCategoryId: string): Promise<ArticleCategoryPayload | null>;

  abstract findDetailBySlug(
    kind: ArticleKind,
    slug: string,
  ): Promise<ArticleCategoryPayload | null>;

  abstract isSlugTaken(kind: ArticleKind, slug: string): Promise<boolean>;

  abstract findMaxPosition(kind: ArticleKind, parentId: string | null): Promise<number>;

  abstract findAllLinks(kind: ArticleKind): Promise<TreeLink[]>;

  abstract findPlacement(
    articleCategoryId: string,
  ): Promise<{ kind: ArticleKind; parentId: string | null; position: number } | null>;

  abstract findExistingIds(
    kind: ArticleKind,
    articleCategoryIdList: string[],
  ): Promise<string[]>;

  abstract create(
    createArticleCategoryRecordInput: CreateArticleCategoryRecordInput,
    parentId: string | null,
    position: number,
  ): Promise<ArticleCategoryPayload>;

  abstract update(
    articleCategoryId: string,
    updateArticleCategoryRecordInput: UpdateArticleCategoryRecordInput,
  ): Promise<ArticleCategoryPayload>;

  abstract move(
    articleCategoryId: string,
    parentId: string | null,
    position: number,
  ): Promise<void>;

  abstract remove(articleCategoryId: string): Promise<void>;

  abstract countChildren(articleCategoryId: string): Promise<number>;

  abstract findChildren(articleCategoryId: string, limit: number): Promise<ErrorViolation[]>;

  abstract countByMediaKey(mediaKey: string): Promise<number>;

  abstract findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]>;
}
