import type { PagePublicResponse, PageResponse } from '@svntravel/contract';

import { generateRichTextWithImageSource } from '#src/_common/utils/generator/generate-rich-text-with-image-source.js';
import { toAdditionalMedia } from '#src/media/media.mapper.js';
import type { StorageService } from '#src/storage/storage.service.js';
import { toAuthorResponse } from '#src/user/user.mapper.js';

import type { PagePayload } from './repositories/page.payload.js';

export const toPagePublicResponse = (
  page: PagePayload,
  storageService: StorageService,
): PagePublicResponse => {
  const toPublicUrl = (key: string) => storageService.getPublicUrl(key);

  return {
    id: page.id,
    title: page.title,
    type: page.type,
    slug: page.slug,
    content: page.content && generateRichTextWithImageSource(page.content, toPublicUrl),
    visibility: page.visibility,
    mainImageUrl: page.mainImageKey ? toPublicUrl(page.mainImageKey) : null,
    additionalMedia: toAdditionalMedia(page.additionalMedia, storageService),
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
  };
};

export const toPageResponse = (
  page: PagePayload,
  storageService: StorageService,
): PageResponse => ({
  ...toPagePublicResponse(page, storageService),
  author: toAuthorResponse(page.author),
});
