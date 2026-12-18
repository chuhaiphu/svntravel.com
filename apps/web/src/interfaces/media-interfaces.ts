import type { MediaResponse } from '@svntravel/contract';

export type MediaPickerItem = Pick<MediaResponse, 'id' | 'name' | 'title' | 'url'>;
