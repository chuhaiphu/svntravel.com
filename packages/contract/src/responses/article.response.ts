import type { EmbeddedUserResponse } from './user.response.js';
import type { ArticleKind } from '../constants/article.constant.js';
import type { Province } from '../constants/province.constant.js';
import type { Visibility } from '../constants/visibility.constant.js';
import type { AdditionalMedia } from '../requests/_shared/additional-media.request.js';
import type { RichTextDocument } from '../requests/_shared/rich-text.request.js';

export interface EmbeddedArticleCategoryResponse {
  id: string;
  title: string;
  slug: string;
  position: number;
}

export interface ArticleCategoryResponse extends EmbeddedArticleCategoryResponse {
  kind: ArticleKind;
  content: RichTextDocument | null;
  parentId: string | null;
  mainImageUrl: string | null;
  additionalMedia: AdditionalMedia;
  createdAt: string;
  updatedAt: string;
}

export interface ArticlePublicResponse {
  id: string;
  kind: ArticleKind;
  title: string;
  slug: string;
  mainImageUrl: string | null;
  additionalMedia: AdditionalMedia;
  visibility: Visibility;
  views: number;
  likes: number;
  content: RichTextDocument | null;
  provinces: Province[];
  categories: EmbeddedArticleCategoryResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface ArticleResponse extends ArticlePublicResponse {
  author: Pick<EmbeddedUserResponse, 'id' | 'email' | 'fullName'> | null;
}

export interface ArticleViewResponse {
  views: number;
}

export interface ArticleLikeResponse {
  liked: boolean;
  likes: number;
}
