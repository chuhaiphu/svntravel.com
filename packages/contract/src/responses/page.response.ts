import type { EmbeddedUserResponse } from './user.response.js';
import type { PageType } from '../constants/page.constant.js';
import type { Visibility } from '../constants/visibility.constant.js';
import type { AdditionalMedia } from '../requests/_shared/additional-media.request.js';
import type { RichTextDocument } from '../requests/_shared/rich-text.request.js';

export interface PagePublicResponse {
  id: string;
  title: string;
  type: PageType;
  slug: string;
  content: RichTextDocument | null;
  visibility: Visibility;
  mainImageUrl: string | null;
  additionalMedia: AdditionalMedia;
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse extends PagePublicResponse {
  author: Pick<EmbeddedUserResponse, 'id' | 'email' | 'fullName'> | null;
}
