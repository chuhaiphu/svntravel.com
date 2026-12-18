import type { PageType, RichTextDocument, Visibility } from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import type { AuthorPayload } from '#src/user/repositories/user.payload.js';

export interface PagePayload {
  id: string;
  title: string;
  type: PageType;
  slug: string;
  content: RichTextDocument | null;
  visibility: Visibility;
  mainImageKey: string | null;
  additionalMedia: AdditionalMediaKeyField;
  author: AuthorPayload | null;
  createdAt: string;
  updatedAt: string;
}
