import type {
  ArticleFilterRequest,
  CreateArticleCategoryRequest,
  CreateArticleRequest,
  UpdateArticleCategoryRequest,
  UpdateArticleRequest,
  Visibility,
} from '@svntravel/contract';

import type {
  MediaKeyField,
  MediaUrlField,
} from '#src/_common/utils/generator/generate-media-key-list.js';

export interface ArticleListParam {
  filter: ArticleFilterRequest;
  visibilityLock?: Visibility;
  articleCategoryIdList?: string[];
}

export type CreateArticleRecordInput = Omit<CreateArticleRequest, keyof MediaUrlField> &
  Omit<MediaKeyField, 'additionalMedia'> & { slug: string };

export type UpdateArticleRecordInput = Omit<UpdateArticleRequest, keyof MediaUrlField> &
  MediaKeyField;

export type CreateArticleCategoryRecordInput = Omit<
  CreateArticleCategoryRequest,
  keyof MediaUrlField
> &
  Omit<MediaKeyField, 'additionalMedia'> & { slug: string };

export type UpdateArticleCategoryRecordInput = Omit<
  UpdateArticleCategoryRequest,
  keyof MediaUrlField
> &
  MediaKeyField;
