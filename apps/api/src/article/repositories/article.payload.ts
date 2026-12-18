import type { ArticleKind, Province, RichTextDocument, Visibility } from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import type { AuthorPayload } from '#src/user/repositories/user.payload.js';

export interface EmbeddedArticleCategoryPayload {
  id: string;
  title: string;
  slug: string;
  position: number;
}

export interface ArticlePayload {
  id: string;
  kind: ArticleKind;
  title: string;
  slug: string;
  mainImageKey: string | null;
  additionalMedia: AdditionalMediaKeyField;
  visibility: Visibility;
  views: number;
  likes: number;
  content: RichTextDocument | null;
  provinces: Province[];
  author: AuthorPayload | null;
  categories: EmbeddedArticleCategoryPayload[];
  createdAt: string;
  updatedAt: string;
}
