import type {
  CreateTourCategoryRequest,
  CreateTourRequest,
  TourFilterRequest,
  UpdateTourCategoryRequest,
  UpdateTourRequest,
  Visibility,
} from '@svntravel/contract';

import type {
  MediaKeyField,
  MediaUrlField,
} from '#src/_common/utils/generator/generate-media-key-list.js';

export interface TourListParam {
  filter: TourFilterRequest;
  visibilityLock?: Visibility;
  tourCategoryIdList?: string[];
}

export type CreateTourRecordInput = Omit<CreateTourRequest, keyof MediaUrlField> &
  Omit<MediaKeyField, 'additionalMedia'> & { slug: string };

export type UpdateTourRecordInput = Omit<UpdateTourRequest, keyof MediaUrlField> &
  MediaKeyField;

export type CreateTourCategoryRecordInput = Omit<
  CreateTourCategoryRequest,
  keyof MediaUrlField
> &
  Omit<MediaKeyField, 'additionalMedia'> & { slug: string };

export type UpdateTourCategoryRecordInput = Omit<
  UpdateTourCategoryRequest,
  keyof MediaUrlField
> &
  MediaKeyField;
