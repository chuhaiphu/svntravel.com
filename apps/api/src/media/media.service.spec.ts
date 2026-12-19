import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  ERROR_RESOURCE,
  MEDIA_TYPE,
  type ErrorViolation,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { MediaInUseException } from '#src/_common/exceptions/media.exception.js';
import { UploadFailedException } from '#src/_common/exceptions/storage.exception.js';
import type { ArticleCategoryRepository } from '#src/article/repositories/article-category.repository.js';
import type { ArticleRepository } from '#src/article/repositories/article.repository.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { PageRepository } from '#src/page/repositories/page.repository.js';
import type { SiteSettingRepository } from '#src/site-setting/repositories/site-setting.repository.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { TourCategoryRepository } from '#src/tour/repositories/tour-category.repository.js';
import type { TourRepository } from '#src/tour/repositories/tour.repository.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { MediaService } from './media.service.js';
import type { MediaRepository } from './repositories/media.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const MEDIA_ID = 'media-uuid';
const MEDIA_KEY = 'avatar.jpg';

const ownerHolder: ErrorViolation = {
  resource: ERROR_RESOURCE.USER,
  id: 'owner-uuid',
  name: 'owner@svntravel.com',
};

const tourHolder: ErrorViolation = {
  resource: ERROR_RESOURCE.TOUR,
  id: 'tour-uuid',
  name: 'Sa Pa Trekking',
};

const tourCategoryHolder: ErrorViolation = {
  resource: ERROR_RESOURCE.TOUR_CATEGORY,
  id: 'tour-category-uuid',
  name: 'Northern Vietnam',
};

interface ServiceOption {
  isWornAsAvatar?: boolean;
  isShownInTour?: boolean;
  isShownInTourCategory?: boolean;
}

function createService({
  isWornAsAvatar = true,
  isShownInTour = false,
  isShownInTourCategory = false,
}: ServiceOption = {}) {
  const removedMediaIdList: string[] = [];
  const createdMediaKeyList: string[] = [];

  const mediaRepository = {
    findDetail: () =>
      Promise.resolve({
        id: MEDIA_ID,
        name: MEDIA_KEY,
        title: null,
        description: null,
        key: MEDIA_KEY,
        type: MEDIA_TYPE.IMAGE,
        mimeType: 'image/jpeg',
        size: null,
        uploadedBy: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    remove: (mediaId: string) => {
      removedMediaIdList.push(mediaId);
      return Promise.resolve();
    },
    create: (input: { key: string }) => {
      createdMediaKeyList.push(input.key);
      return Promise.resolve();
    },
  } as unknown as MediaRepository;

  const unusedRepository = {
    countByMediaKey: () => Promise.resolve(0),
    findByMediaKey: () => Promise.resolve([]),
  };

  const tourRepository = {
    countByMediaKey: () => Promise.resolve(isShownInTour ? 1 : 0),
    findByMediaKey: () => Promise.resolve(isShownInTour ? [tourHolder] : []),
  } as unknown as TourRepository;

  const tourCategoryRepository = {
    countByMediaKey: () => Promise.resolve(isShownInTourCategory ? 1 : 0),
    findByMediaKey: () => Promise.resolve(isShownInTourCategory ? [tourCategoryHolder] : []),
  } as unknown as TourCategoryRepository;

  const userRepository = {
    countByMediaKey: () => Promise.resolve(isWornAsAvatar ? 1 : 0),
    findByMediaKey: () => Promise.resolve(isWornAsAvatar ? [ownerHolder] : []),
    findGrantedPermissionCells: () =>
      Promise.resolve([
        { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
      ]),
  } as unknown as UserRepository;

  const mediaService = new MediaService(
    mediaRepository,
    unusedRepository as unknown as PageRepository,
    unusedRepository as unknown as ArticleRepository,
    unusedRepository as unknown as ArticleCategoryRepository,
    tourRepository,
    tourCategoryRepository,
    { findByMediaKey: () => Promise.resolve([]) } as unknown as SiteSettingRepository,
    userRepository,
    {
      put: () => Promise.reject(new Error('disk full')),
      delete: () => Promise.resolve(),
    } as unknown as StorageService,
  );

  return { mediaService, removedMediaIdList, createdMediaKeyList };
}

describe('MediaService.remove — an image an owner role holder wears as avatar', () => {
  it('blocks the removal and names the holder', async () => {
    const { mediaService, removedMediaIdList } = createService();

    const error = await mediaService.remove(MEDIA_ID, ACTOR).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(MediaInUseException);
    expect((error as MediaInUseException).getResponse()).toMatchObject({
      errorDetail: { violationList: [ownerHolder], violationTotal: 1 },
    });
    expect(removedMediaIdList).toEqual([]);
  });
});

describe('MediaService.remove — an image a tour shows', () => {
  it('blocks the removal and names the tour', async () => {
    const { mediaService, removedMediaIdList } = createService({
      isWornAsAvatar: false,
      isShownInTour: true,
    });

    const error = await mediaService.remove(MEDIA_ID, ACTOR).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(MediaInUseException);
    expect((error as MediaInUseException).getResponse()).toMatchObject({
      errorDetail: { violationList: [tourHolder], violationTotal: 1 },
    });
    expect(removedMediaIdList).toEqual([]);
  });
});

describe('MediaService.remove — an image a tour category shows', () => {
  it('blocks the removal and names the tour category', async () => {
    const { mediaService, removedMediaIdList } = createService({
      isWornAsAvatar: false,
      isShownInTourCategory: true,
    });

    const error = await mediaService.remove(MEDIA_ID, ACTOR).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(MediaInUseException);
    expect((error as MediaInUseException).getResponse()).toMatchObject({
      errorDetail: { violationList: [tourCategoryHolder], violationTotal: 1 },
    });
    expect(removedMediaIdList).toEqual([]);
  });
});

describe('MediaService.upload — the storage refuses the file', () => {
  it('throws UploadFailedException and writes no media row', async () => {
    const { mediaService, createdMediaKeyList } = createService();
    const file = {
      originalname: 'ha-long-bay.png',
      mimetype: 'image/png',
      buffer: Buffer.from([]),
      size: 0,
    } as Express.Multer.File;

    const error = await mediaService.upload(ACTOR, file, {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UploadFailedException);
    expect(createdMediaKeyList).toEqual([]);
  });
});
