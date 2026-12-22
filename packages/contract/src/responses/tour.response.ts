import type { EmbeddedUserResponse } from './user.response.js';
import type { Province } from '../constants/province.constant.js';
import type { Visibility } from '../constants/visibility.constant.js';
import type { AdditionalMedia } from '../requests/_shared/additional-media.request.js';
import type { RichTextDocument } from '../requests/_shared/rich-text.request.js';

export interface EmbeddedTourCategoryResponse {
  id: string;
  title: string;
  slug: string;
  position: number;
}

export interface TourCategoryResponse extends EmbeddedTourCategoryResponse {
  content: RichTextDocument | null;
  parentId: string | null;
  mainImageUrl: string | null;
  additionalMedia: AdditionalMedia;
  homePosition: number | null;
  createdAt: string;
  updatedAt: string;
  meta: TourCategoryMeta;
}

export interface TourCategoryMeta {
  tourCount: number;
}

export interface TourPublicResponse {
  id: string;
  title: string;
  slug: string;
  mainImageUrl: string | null;
  additionalMedia: AdditionalMedia;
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
  categories: EmbeddedTourCategoryResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface TourResponse extends TourPublicResponse {
  author: Pick<EmbeddedUserResponse, 'id' | 'email' | 'fullName'> | null;
}

export interface TourViewResponse {
  views: number;
}

export interface TourLikeResponse {
  liked: boolean;
  likes: number;
}
