import type { AdditionalMedia, MediaResponse } from '@svntravel/contract';

import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import type {
  AdditionalMediaKeyField,
  MediaKeyField,
  MediaUrlField,
} from '#src/_common/utils/generator/generate-media-key-list.js';
import { generateRichTextWithImageSource } from '#src/_common/utils/generator/generate-rich-text-with-image-source.js';
import type { StorageService } from '#src/storage/storage.service.js';
import { toAuthorResponse } from '#src/user/user.mapper.js';

import type { MediaPayload } from './repositories/media.payload.js';

export const toMediaResponse = (
  media: MediaPayload,
  storageService: StorageService,
): MediaResponse => {
  const { key, uploadedBy, ...mediaField } = media;

  return {
    ...mediaField,
    uploadedBy: toAuthorResponse(uploadedBy),
    url: storageService.getPublicUrl(key),
  };
};

export const toMediaKey = (url: string, storageService: StorageService): string => {
  const key = storageService.getKeyFromPublicUrl(url);
  if (key === null) throw new MediaNotFoundException();

  return key;
};

export const toMediaKeyField = (
  mediaUrlField: MediaUrlField,
  storageService: StorageService,
): MediaKeyField => {
  const { mainImageUrl, additionalMedia, content } = mediaUrlField;
  const toKey = (url: string) => toMediaKey(url, storageService);

  const video = additionalMedia?.video;
  const videoKeyBlock = video && {
    url: video.url,
    ...(video.thumbnailUrl !== undefined && { thumbnailKey: toKey(video.thumbnailUrl) }),
    position: video.position,
  };

  const gallery = additionalMedia?.gallery;
  const galleryKeyBlock = gallery && {
    imageKeys: gallery.imageUrls.map(toKey),
    position: gallery.position,
  };

  return {
    ...(mainImageUrl !== undefined && { mainImageKey: mainImageUrl && toKey(mainImageUrl) }),
    ...(additionalMedia !== undefined && {
      additionalMedia: {
        ...(videoKeyBlock && { video: videoKeyBlock }),
        ...(galleryKeyBlock && { gallery: galleryKeyBlock }),
      },
    }),
    ...(content !== undefined && {
      content: content && generateRichTextWithImageSource(content, toKey),
    }),
  };
};

export const toAdditionalMedia = (
  additionalMedia: AdditionalMediaKeyField,
  storageService: StorageService,
): AdditionalMedia => {
  const { video, gallery } = additionalMedia;
  const toUrl = (key: string) => storageService.getPublicUrl(key);

  const videoUrlBlock = video && {
    url: video.url,
    ...(video.thumbnailKey !== undefined && { thumbnailUrl: toUrl(video.thumbnailKey) }),
    position: video.position,
  };

  const galleryUrlBlock = gallery && {
    imageUrls: gallery.imageKeys.map(toUrl),
    position: gallery.position,
  };

  return {
    ...(videoUrlBlock && { video: videoUrlBlock }),
    ...(galleryUrlBlock && { gallery: galleryUrlBlock }),
  };
};
