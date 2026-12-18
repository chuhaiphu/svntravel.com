import type { UpdateMediaRequest } from '@svntravel/contract';

import type { MediaListParam, MediaRecordInput } from '../media.interface.js';
import type { MediaPayload } from './media.payload.js';

export abstract class MediaRepository {
  abstract count(mediaListParam: MediaListParam): Promise<number>;

  abstract findAll(
    mediaListParam: MediaListParam,
    page: number,
    limit: number,
  ): Promise<MediaPayload[]>;

  abstract findDetail(mediaId: string): Promise<MediaPayload | null>;

  abstract findExistingKeys(keyList: string[]): Promise<string[]>;

  abstract create(mediaRecordInput: MediaRecordInput): Promise<MediaPayload>;

  abstract update(
    mediaId: string,
    updateMediaRequest: UpdateMediaRequest,
  ): Promise<MediaPayload>;

  abstract remove(mediaId: string): Promise<void>;
}
