import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  BLOCK_POSITION,
  ERROR_RESOURCE,
  VISIBILITY,
  type ErrorViolation,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  TourCategoryCycleException,
  TourCategoryHasChildrenException,
  TourCategoryNotFoundException,
  TourCategorySlugTakenException,
} from '#src/_common/exceptions/tour.exception.js';
import type { TourCategoryTourLink } from '#src/_common/utils/calculator/calculate-tour-count.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { TourCategoryService } from './tour-category.service.js';
import type { TourCategoryPayload } from '../repositories/tour-category.payload.js';
import type { TourCategoryRepository } from '../repositories/tour-category.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const MEDIA_BASE_URL = 'https://cms-media.svntravel.com/';
const STORED_MEDIA_KEY = 'ha-long-bay.jpg';

const buildTourCategory = (
  tourCategoryId: string,
  tourCategoryField: Partial<TourCategoryPayload> = {},
): TourCategoryPayload => ({
  id: tourCategoryId,
  title: 'Northern Vietnam',
  slug: tourCategoryId,
  position: 0,
  content: null,
  parentId: null,
  mainImageKey: null,
  additionalMedia: {},
  homePosition: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...tourCategoryField,
});

const PARENT_CATEGORY = buildTourCategory('northern-vietnam', {
  mainImageKey: STORED_MEDIA_KEY,
});
const CHILD_CATEGORY = buildTourCategory('sa-pa', {
  title: 'Sa Pa',
  parentId: 'northern-vietnam',
});

// Ha Giang Loop is in both categories, and Fansipan Trek is not public yet.
const TOUR_LINK_LIST_BY_VISIBILITY: Record<Visibility, TourCategoryTourLink[]> = {
  [VISIBILITY.PUBLIC]: [
    { tourCategoryId: 'northern-vietnam', tourId: 'ha-giang-loop' },
    { tourCategoryId: 'northern-vietnam', tourId: 'ba-be-lake' },
    { tourCategoryId: 'sa-pa', tourId: 'ha-giang-loop' },
    { tourCategoryId: 'sa-pa', tourId: 'muong-hoa-valley' },
  ],
  [VISIBILITY.PRIVATE]: [{ tourCategoryId: 'sa-pa', tourId: 'fansipan-trek' }],
};

const CHILD_VIOLATION: ErrorViolation = {
  resource: ERROR_RESOURCE.TOUR_CATEGORY,
  id: 'sa-pa',
  name: 'Sa Pa',
};

interface ServiceOption {
  takenSlugList?: string[];
  hasSlugConflict?: boolean;
}

function createService({ takenSlugList = [], hasSlugConflict = false }: ServiceOption = {}) {
  const categoryList = [PARENT_CATEGORY, CHILD_CATEGORY];
  const writeList: string[] = [];

  const tourCategoryRepository = {
    findAll: () => Promise.resolve(categoryList),
    findDetail: (tourCategoryId: string) =>
      Promise.resolve(categoryList.find((category) => category.id === tourCategoryId) ?? null),
    findDetailBySlug: (slug: string) =>
      Promise.resolve(categoryList.find((category) => category.slug === slug) ?? null),
    isSlugTaken: (slug: string) => Promise.resolve(takenSlugList.includes(slug)),
    findMaxPosition: () => Promise.resolve(0),
    findAllLinks: () =>
      Promise.resolve(categoryList.map(({ id, parentId }) => ({ id, parentId }))),
    findAllTourLinks: (visibility: Visibility) =>
      Promise.resolve(TOUR_LINK_LIST_BY_VISIBILITY[visibility]),
    create: (
      tourCategoryInput: Partial<TourCategoryPayload> & { slug: string },
      parentId: string | null,
      position: number,
    ) => {
      if (hasSlugConflict) return Promise.reject(new UniqueConstraintViolationError());
      writeList.push(`create ${tourCategoryInput.slug}`);
      return Promise.resolve(
        buildTourCategory(tourCategoryInput.slug, { ...tourCategoryInput, parentId, position }),
      );
    },
    update: (tourCategoryId: string, tourCategoryInput: Partial<TourCategoryPayload>) => {
      writeList.push(`update ${tourCategoryId}`);
      return Promise.resolve(buildTourCategory(tourCategoryId, tourCategoryInput));
    },
    move: (tourCategoryId: string, parentId: string | null, position: number) => {
      writeList.push(`move ${tourCategoryId} under ${parentId} at ${position}`);
      return Promise.resolve();
    },
    remove: (tourCategoryId: string) => {
      writeList.push(`remove ${tourCategoryId}`);
      return Promise.resolve();
    },
    countChildren: (tourCategoryId: string) =>
      Promise.resolve(
        categoryList.filter((category) => category.parentId === tourCategoryId).length,
      ),
    findChildren: () => Promise.resolve([CHILD_VIOLATION]),
  } as unknown as TourCategoryRepository;

  const mediaRepository = {
    findExistingKeys: (mediaKeyList: string[]) =>
      Promise.resolve(mediaKeyList.filter((mediaKey) => mediaKey === STORED_MEDIA_KEY)),
  } as unknown as MediaRepository;

  const storageService = {
    getPublicUrl: (key: string) => `${MEDIA_BASE_URL}${key}`,
    getKeyFromPublicUrl: (publicUrl: string) =>
      publicUrl.startsWith(MEDIA_BASE_URL) ? publicUrl.slice(MEDIA_BASE_URL.length) : null,
  } as unknown as StorageService;

  const tourCategoryService = new TourCategoryService(
    tourCategoryRepository,
    { run: <T>(work: () => Promise<T>) => work() },
    mediaRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    storageService,
  );

  return { tourCategoryService, writeList };
}

describe('TourCategoryService.findPublicList', () => {
  it('returns every category with public image URLs', async () => {
    const { tourCategoryService } = createService();

    const tourCategoryList = await tourCategoryService.findPublicList();

    expect(tourCategoryList.map((tourCategory) => tourCategory.id)).toEqual([
      'northern-vietnam',
      'sa-pa',
    ]);
    expect(tourCategoryList[0].mainImageUrl).toBe(`${MEDIA_BASE_URL}${STORED_MEDIA_KEY}`);
  });

  it('carries the public tours of a category and of its sub-category in meta', async () => {
    const { tourCategoryService } = createService();

    const tourCategoryList = await tourCategoryService.findPublicList();

    expect(tourCategoryList.map((tourCategory) => tourCategory.meta)).toEqual([
      { tourCount: 3 },
      { tourCount: 2 },
    ]);
  });
});

describe('TourCategoryService.findPublicDetailBySlug', () => {
  it('returns the category with that slug', async () => {
    const { tourCategoryService } = createService();

    await expect(tourCategoryService.findPublicDetailBySlug('sa-pa')).resolves.toMatchObject({
      id: 'sa-pa',
      parentId: 'northern-vietnam',
      meta: { tourCount: 2 },
    });
  });

  it('answers TOUR_CATEGORY_NOT_FOUND for a slug no category has', async () => {
    const { tourCategoryService } = createService();

    await expect(
      tourCategoryService.findPublicDetailBySlug('mekong-delta'),
    ).rejects.toBeInstanceOf(TourCategoryNotFoundException);
  });
});

describe('TourCategoryService.create', () => {
  it('gives a title whose slug is taken the next free slug', async () => {
    const { tourCategoryService, writeList } = createService({ takenSlugList: ['ha-giang'] });

    const tourCategory = await tourCategoryService.create(ACTOR, { title: 'Ha Giang' });

    expect(tourCategory.slug).toBe('ha-giang-2');
    expect(writeList).toEqual(['create ha-giang-2']);
  });

  it('counts no tour in a new category', async () => {
    const { tourCategoryService } = createService();

    const tourCategory = await tourCategoryService.create(ACTOR, { title: 'Ha Giang' });

    expect(tourCategory.meta.tourCount).toBe(0);
  });

  it('answers TOUR_CATEGORY_SLUG_TAKEN when another write takes the slug first', async () => {
    const { tourCategoryService } = createService({ hasSlugConflict: true });

    await expect(
      tourCategoryService.create(ACTOR, { title: 'Ha Giang', slug: 'ha-giang' }),
    ).rejects.toBeInstanceOf(TourCategorySlugTakenException);
  });

  it('answers TOUR_CATEGORY_NOT_FOUND for a parent no category has, and writes nothing', async () => {
    const { tourCategoryService, writeList } = createService();

    await expect(
      tourCategoryService.create(ACTOR, { title: 'Ha Giang', parentId: 'central-vietnam' }),
    ).rejects.toBeInstanceOf(TourCategoryNotFoundException);
    expect(writeList).toEqual([]);
  });

  it('answers MEDIA_NOT_FOUND for an image the library does not hold, and writes nothing', async () => {
    const { tourCategoryService, writeList } = createService();

    await expect(
      tourCategoryService.create(ACTOR, {
        title: 'Ha Giang',
        mainImageUrl: `${MEDIA_BASE_URL}missing.jpg`,
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(writeList).toEqual([]);
  });
});

describe('TourCategoryService.update', () => {
  it('moves a category to the top level, after the last one there', async () => {
    const { tourCategoryService, writeList } = createService();

    await tourCategoryService.update('sa-pa', ACTOR, { parentId: null });

    expect(writeList).toEqual(['move sa-pa under null at 1', 'update sa-pa']);
  });

  it('carries the tour count of the category in meta', async () => {
    const { tourCategoryService } = createService();

    const tourCategory = await tourCategoryService.update('northern-vietnam', ACTOR, {
      homePosition: 1,
    });

    expect(tourCategory.meta.tourCount).toBe(3);
  });

  it('answers TOUR_CATEGORY_CYCLE for a move under its own descendant, and writes nothing', async () => {
    const { tourCategoryService, writeList } = createService();

    await expect(
      tourCategoryService.update('northern-vietnam', ACTOR, { parentId: 'sa-pa' }),
    ).rejects.toBeInstanceOf(TourCategoryCycleException);
    expect(writeList).toEqual([]);
  });

  it('answers MEDIA_NOT_FOUND for a gallery image the library does not hold, and writes nothing', async () => {
    const { tourCategoryService, writeList } = createService();

    await expect(
      tourCategoryService.update('sa-pa', ACTOR, {
        additionalMedia: {
          gallery: {
            imageUrls: [`${MEDIA_BASE_URL}missing.jpg`],
            position: BLOCK_POSITION.TOP,
          },
        },
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(writeList).toEqual([]);
  });
});

describe('TourCategoryService.remove', () => {
  it('removes a category with no sub-category', async () => {
    const { tourCategoryService, writeList } = createService();

    await tourCategoryService.remove('sa-pa', ACTOR);

    expect(writeList).toEqual(['remove sa-pa']);
  });

  it('answers TOUR_CATEGORY_HAS_CHILDREN naming the sub-category, and removes nothing', async () => {
    const { tourCategoryService, writeList } = createService();

    const error = await tourCategoryService
      .remove('northern-vietnam', ACTOR)
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(TourCategoryHasChildrenException);
    expect((error as TourCategoryHasChildrenException).getResponse()).toMatchObject({
      errorDetail: { violationList: [CHILD_VIOLATION], violationTotal: 1 },
    });
    expect(writeList).toEqual([]);
  });
});
