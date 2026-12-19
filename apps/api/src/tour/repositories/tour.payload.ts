import type { Province, RichTextDocument, Visibility } from '@svntravel/contract';

import type { AdditionalMediaKeyField } from '#src/_common/utils/generator/generate-media-key-list.js';
import type { AuthorPayload } from '#src/user/repositories/user.payload.js';

export interface EmbeddedTourCategoryPayload {
  id: string;
  title: string;
  slug: string;
  position: number;
}

export interface TourPayload {
  id: string;
  title: string;
  slug: string;
  mainImageKey: string | null;
  additionalMedia: AdditionalMediaKeyField;
  visibility: Visibility;
  views: number;
  likes: number;
  content: RichTextDocument | null;
  provinces: Province[];
  durationDays: number | null;
  adultPrice: number | null;
  discountPrice: number | null;
  childPrice: number | null;
  homePosition: number | null;
  author: AuthorPayload | null;
  categories: EmbeddedTourCategoryPayload[];
  createdAt: string;
  updatedAt: string;
}
