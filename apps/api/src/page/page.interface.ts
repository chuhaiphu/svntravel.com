import type {
  CreatePageRequest,
  PageFilterRequest,
  UpdatePageRequest,
  Visibility,
} from '@svntravel/contract';

import type {
  MediaKeyField,
  MediaUrlField,
} from '#src/_common/utils/generator/generate-media-key-list.js';

export interface PageListParam {
  filter: PageFilterRequest;
  visibilityLock?: Visibility;
}

export type CreatePageRecordInput = Omit<CreatePageRequest, keyof MediaUrlField> &
  Omit<MediaKeyField, 'additionalMedia'> & { slug: string };

export type UpdatePageRecordInput = Omit<UpdatePageRequest, keyof MediaUrlField> &
  MediaKeyField;
