import type {
  TourCategoryResponse,
  TourPublicResponse,
  TourResponse,
} from '@svntravel/contract';

import { generateRichTextWithImageSource } from '#src/_common/utils/generator/generate-rich-text-with-image-source.js';
import { toAdditionalMedia } from '#src/media/media.mapper.js';
import type { StorageService } from '#src/storage/storage.service.js';
import { toAuthorResponse } from '#src/user/user.mapper.js';

import type { TourCategoryPayload } from './repositories/tour-category.payload.js';
import type { TourPayload } from './repositories/tour.payload.js';

export const toTourPublicResponse = (
  tour: TourPayload,
  storageService: StorageService,
): TourPublicResponse => {
  const toPublicUrl = (key: string) => storageService.getPublicUrl(key);

  return {
    id: tour.id,
    title: tour.title,
    slug: tour.slug,
    mainImageUrl: tour.mainImageKey ? toPublicUrl(tour.mainImageKey) : null,
    additionalMedia: toAdditionalMedia(tour.additionalMedia, storageService),
    visibility: tour.visibility,
    views: tour.views,
    likes: tour.likes,
    content: tour.content && generateRichTextWithImageSource(tour.content, toPublicUrl),
    provinces: tour.provinces,
    durationDays: tour.durationDays,
    adultPrice: tour.adultPrice,
    discountPrice: tour.discountPrice,
    childPrice: tour.childPrice,
    homePosition: tour.homePosition,
    categories: tour.categories,
    createdAt: tour.createdAt,
    updatedAt: tour.updatedAt,
  };
};

export const toTourResponse = (
  tour: TourPayload,
  storageService: StorageService,
): TourResponse => ({
  ...toTourPublicResponse(tour, storageService),
  author: toAuthorResponse(tour.author),
});

export const toTourCategoryResponse = (
  tourCategory: TourCategoryPayload,
  tourCount: number,
  storageService: StorageService,
): TourCategoryResponse => {
  const toPublicUrl = (key: string) => storageService.getPublicUrl(key);
  const { content, mainImageKey, additionalMedia, ...tourCategoryField } = tourCategory;

  return {
    ...tourCategoryField,
    content: content && generateRichTextWithImageSource(content, toPublicUrl),
    mainImageUrl: mainImageKey ? toPublicUrl(mainImageKey) : null,
    additionalMedia: toAdditionalMedia(additionalMedia, storageService),
    meta: { tourCount },
  };
};
