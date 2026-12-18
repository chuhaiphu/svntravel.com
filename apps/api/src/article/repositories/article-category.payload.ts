import type { ArticleKind, RichTextDocument } from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';

export interface ArticleCategoryPayload {
  id: string;
  kind: ArticleKind;
  title: string;
  slug: string;
  position: number;
  content: RichTextDocument | null;
  parentId: string | null;
  mainImageKey: string | null;
  additionalMedia: AdditionalMediaKeyField;
  createdAt: string;
  updatedAt: string;
}
