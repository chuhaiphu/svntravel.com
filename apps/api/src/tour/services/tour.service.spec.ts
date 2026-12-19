import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND, BLOCK_POSITION, VISIBILITY } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  TourDiscountPriceInvalidException,
  TourNotFoundException,
  TourSlugTakenException,
} from '#src/_common/exceptions/tour.exception.js';
import { UserNotFoundException } from '#src/_common/exceptions/user.exception.js';
import { generateCalendarDate } from '#src/_common/utils/generator/string-generator/generate-calendar-date.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { UserStatePayload } from '#src/user/repositories/user.payload.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { TourService } from './tour.service.js';
import type { TourCategoryRepository } from '../repositories/tour-category.repository.js';
import type { TourPayload } from '../repositories/tour.payload.js';
import type { TourRepository } from '../repositories/tour.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const AUTHOR_ID = 'author-uuid';
const TOUR_ID = 'tour-uuid';
const IP_ADDRESS = '203.0.113.7';
const VISITOR_ID = '6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f';
const VIEWS = 42;
const LIKES = 7;
const MEDIA_BASE_URL = 'https://cms-media.svntravel.com/';

const buildTour = (tourField: Partial<TourPayload> = {}): TourPayload => ({
  id: TOUR_ID,
  title: 'Sa Pa Trekking',
  slug: 'sa-pa-trekking',
  mainImageKey: null,
  additionalMedia: {},
  visibility: VISIBILITY.PUBLIC,
  views: VIEWS,
  likes: LIKES,
  content: null,
  provinces: [],
  durationDays: 3,
  adultPrice: 3_500_000,
  discountPrice: null,
  childPrice: 2_000_000,
  homePosition: null,
  author: null,
  categories: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...tourField,
});

interface ServiceOption {
  storedTour?: TourPayload | null;
  takenSlugList?: string[];
  hasSlugConflict?: boolean;
  isAuthorFound?: boolean;
  hasLiked?: boolean;
}

interface CreateViewCall {
  tourId: string;
  ipAddress: string;
  viewedAt: Date;
  viewDate: string;
}

function createService({
  storedTour = buildTour(),
  takenSlugList = [],
  hasSlugConflict = false,
  isAuthorFound = true,
  hasLiked = false,
}: ServiceOption = {}) {
  const createdSlugList: string[] = [];
  const updateInputList: unknown[] = [];
  const authorLookupList: string[] = [];
  const createViewCallList: CreateViewCall[] = [];
  const likeCallList: string[] = [];

  const tourRepository = {
    findDetail: () => Promise.resolve(storedTour),
    isSlugTaken: (slug: string) => Promise.resolve(takenSlugList.includes(slug)),
    create: (createInput: Partial<TourPayload> & { slug: string }) => {
      if (hasSlugConflict) return Promise.reject(new UniqueConstraintViolationError());
      createdSlugList.push(createInput.slug);
      return Promise.resolve(buildTour(createInput));
    },
    update: (_tourId: string, updateInput: Partial<TourPayload>) => {
      updateInputList.push(updateInput);
      return Promise.resolve(buildTour(updateInput));
    },
    createView: (tourId: string, ipAddress: string, viewedAt: Date, viewDate: string) => {
      createViewCallList.push({ tourId, ipAddress, viewedAt, viewDate });
      return Promise.resolve(VIEWS + 1);
    },
    hasLiked: () => Promise.resolve(hasLiked),
    createLike: (tourId: string, visitorId: string) => {
      likeCallList.push(`like ${tourId} by ${visitorId}`);
      return Promise.resolve(LIKES + 1);
    },
    removeLike: (tourId: string, visitorId: string) => {
      likeCallList.push(`unlike ${tourId} by ${visitorId}`);
      return Promise.resolve(LIKES - 1);
    },
  } as unknown as TourRepository;

  const userRepository = {
    findState: (userId: string) => {
      authorLookupList.push(userId);
      return Promise.resolve(isAuthorFound ? ({ id: userId } as UserStatePayload) : null);
    },
    findGrantedPermissionCells: () =>
      Promise.resolve([
        { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
      ]),
  } as unknown as UserRepository;

  const tourService = new TourService(
    tourRepository,
    {} as TourCategoryRepository,
    { run: <T>(work: () => Promise<T>) => work() },
    { findExistingKeys: () => Promise.resolve([]) } as unknown as MediaRepository,
    userRepository,
    {
      getPublicUrl: (key: string) => `${MEDIA_BASE_URL}${key}`,
      getKeyFromPublicUrl: (publicUrl: string) =>
        publicUrl.startsWith(MEDIA_BASE_URL) ? publicUrl.slice(MEDIA_BASE_URL.length) : null,
    } as unknown as StorageService,
  );

  return {
    tourService,
    createdSlugList,
    updateInputList,
    authorLookupList,
    createViewCallList,
    likeCallList,
  };
}

describe('TourService.create', () => {
  it('gives a title whose slug is taken the next free slug', async () => {
    const { tourService, createdSlugList } = createService({
      takenSlugList: ['sa-pa-trekking'],
    });

    const tour = await tourService.create(ACTOR, { title: 'Sa Pa Trekking' });

    expect(tour.slug).toBe('sa-pa-trekking-2');
    expect(createdSlugList).toEqual(['sa-pa-trekking-2']);
  });

  it('answers TOUR_SLUG_TAKEN when another write takes the slug first', async () => {
    const { tourService } = createService({ hasSlugConflict: true });

    await expect(
      tourService.create(ACTOR, { title: 'Sa Pa Trekking', slug: 'sa-pa-trekking' }),
    ).rejects.toBeInstanceOf(TourSlugTakenException);
  });

  it('answers TOUR_DISCOUNT_PRICE_INVALID for a discount price with no adult price, and writes nothing', async () => {
    const { tourService, createdSlugList } = createService();

    await expect(
      tourService.create(ACTOR, { title: 'Sa Pa Trekking', discountPrice: 2_990_000 }),
    ).rejects.toBeInstanceOf(TourDiscountPriceInvalidException);
    expect(createdSlugList).toEqual([]);
  });

  it('answers MEDIA_NOT_FOUND for an image the library does not hold, and writes nothing', async () => {
    const { tourService, createdSlugList } = createService();

    await expect(
      tourService.create(ACTOR, {
        title: 'Sa Pa Trekking',
        mainImageUrl: `${MEDIA_BASE_URL}missing.jpg`,
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(createdSlugList).toEqual([]);
  });
});

describe('TourService.update — the discount price', () => {
  it('compares a discount price sent alone against the stored adult price', async () => {
    const { tourService, updateInputList } = createService();

    await tourService.update(TOUR_ID, ACTOR, { discountPrice: 2_990_000 });

    expect(updateInputList).toEqual([{ discountPrice: 2_990_000 }]);
  });

  it('answers TOUR_DISCOUNT_PRICE_INVALID for a discount price equal to the stored adult price, and writes nothing', async () => {
    const { tourService, updateInputList } = createService();

    await expect(
      tourService.update(TOUR_ID, ACTOR, { discountPrice: 3_500_000 }),
    ).rejects.toBeInstanceOf(TourDiscountPriceInvalidException);
    expect(updateInputList).toEqual([]);
  });

  it('answers TOUR_DISCOUNT_PRICE_INVALID for an adult price lowered to the stored discount price, and writes nothing', async () => {
    const { tourService, updateInputList } = createService({
      storedTour: buildTour({ discountPrice: 2_990_000 }),
    });

    await expect(
      tourService.update(TOUR_ID, ACTOR, { adultPrice: 2_990_000 }),
    ).rejects.toBeInstanceOf(TourDiscountPriceInvalidException);
    expect(updateInputList).toEqual([]);
  });

  it('answers TOUR_DISCOUNT_PRICE_INVALID for a cleared adult price while the discount price stays, and writes nothing', async () => {
    const { tourService, updateInputList } = createService({
      storedTour: buildTour({ discountPrice: 2_990_000 }),
    });

    await expect(
      tourService.update(TOUR_ID, ACTOR, { adultPrice: null }),
    ).rejects.toBeInstanceOf(TourDiscountPriceInvalidException);
    expect(updateInputList).toEqual([]);
  });

  it('clears both prices together', async () => {
    const { tourService, updateInputList } = createService({
      storedTour: buildTour({ discountPrice: 2_990_000 }),
    });

    await tourService.update(TOUR_ID, ACTOR, { adultPrice: null, discountPrice: null });

    expect(updateInputList).toEqual([{ adultPrice: null, discountPrice: null }]);
  });
});

describe('TourService.update — the author', () => {
  it('writes an author who has an account', async () => {
    const { tourService, updateInputList, authorLookupList } = createService();

    await tourService.update(TOUR_ID, ACTOR, { authorUserId: AUTHOR_ID });

    expect(authorLookupList).toEqual([AUTHOR_ID]);
    expect(updateInputList).toEqual([{ authorUserId: AUTHOR_ID }]);
  });

  it('answers USER_NOT_FOUND for an author with no account, and writes nothing', async () => {
    const { tourService, updateInputList } = createService({ isAuthorFound: false });

    await expect(
      tourService.update(TOUR_ID, ACTOR, { authorUserId: AUTHOR_ID }),
    ).rejects.toBeInstanceOf(UserNotFoundException);
    expect(updateInputList).toEqual([]);
  });

  it('skips the lookup when the request names the current author', async () => {
    const { tourService, updateInputList, authorLookupList } = createService({
      storedTour: buildTour({
        author: { id: AUTHOR_ID, email: 'author@svntravel.com', fullName: null },
      }),
      isAuthorFound: false,
    });

    await tourService.update(TOUR_ID, ACTOR, { authorUserId: AUTHOR_ID });

    expect(authorLookupList).toEqual([]);
    expect(updateInputList).toEqual([{ authorUserId: AUTHOR_ID }]);
  });

  it('leaves the author alone when the request names none', async () => {
    const { tourService, updateInputList, authorLookupList } = createService({
      isAuthorFound: false,
    });

    await tourService.update(TOUR_ID, ACTOR, { title: 'Sa Pa Trekking in Spring' });

    expect(authorLookupList).toEqual([]);
    expect(updateInputList).toEqual([{ title: 'Sa Pa Trekking in Spring' }]);
  });
});

describe('TourService.update — the images', () => {
  it('answers MEDIA_NOT_FOUND for a gallery image the library does not hold, and writes nothing', async () => {
    const { tourService, updateInputList } = createService();

    await expect(
      tourService.update(TOUR_ID, ACTOR, {
        additionalMedia: {
          gallery: {
            imageUrls: [`${MEDIA_BASE_URL}missing.jpg`],
            position: BLOCK_POSITION.TOP,
          },
        },
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(updateInputList).toEqual([]);
  });
});

describe('TourService.registerView', () => {
  it('stamps the view on the server and labels it with the day of that same instant', async () => {
    const { tourService, createViewCallList } = createService();

    const viewResponse = await tourService.registerView(TOUR_ID, IP_ADDRESS);

    expect(viewResponse).toEqual({ views: VIEWS + 1 });
    expect(createViewCallList).toHaveLength(1);
    const [{ tourId, ipAddress, viewedAt, viewDate }] = createViewCallList;
    expect(tourId).toBe(TOUR_ID);
    expect(ipAddress).toBe(IP_ADDRESS);
    expect(viewDate).toBe(generateCalendarDate(viewedAt));
  });

  it.each([buildTour({ visibility: VISIBILITY.PRIVATE }), null])(
    'answers TOUR_NOT_FOUND for a tour that is private or missing, and writes nothing',
    async (storedTour) => {
      const { tourService, createViewCallList } = createService({ storedTour });

      await expect(tourService.registerView(TOUR_ID, IP_ADDRESS)).rejects.toBeInstanceOf(
        TourNotFoundException,
      );
      expect(createViewCallList).toEqual([]);
    },
  );
});

describe('TourService.findLike', () => {
  it.each([true, false])('reports liked %p with the tour like count', async (hasLiked) => {
    const { tourService, likeCallList } = createService({ hasLiked });

    await expect(tourService.findLike(TOUR_ID, VISITOR_ID)).resolves.toEqual({
      liked: hasLiked,
      likes: LIKES,
    });
    expect(likeCallList).toEqual([]);
  });

  it('answers TOUR_NOT_FOUND for a private tour', async () => {
    const { tourService } = createService({
      storedTour: buildTour({ visibility: VISIBILITY.PRIVATE }),
    });

    await expect(tourService.findLike(TOUR_ID, VISITOR_ID)).rejects.toBeInstanceOf(
      TourNotFoundException,
    );
  });
});

describe('TourService.like', () => {
  it('records the like for the visitor and returns the new count as liked', async () => {
    const { tourService, likeCallList } = createService();

    await expect(tourService.like(TOUR_ID, VISITOR_ID)).resolves.toEqual({
      liked: true,
      likes: LIKES + 1,
    });
    expect(likeCallList).toEqual([`like ${TOUR_ID} by ${VISITOR_ID}`]);
  });

  it.each([buildTour({ visibility: VISIBILITY.PRIVATE }), null])(
    'answers TOUR_NOT_FOUND for a tour that is private or missing, and writes nothing',
    async (storedTour) => {
      const { tourService, likeCallList } = createService({ storedTour });

      await expect(tourService.like(TOUR_ID, VISITOR_ID)).rejects.toBeInstanceOf(
        TourNotFoundException,
      );
      expect(likeCallList).toEqual([]);
    },
  );
});

describe('TourService.unlike', () => {
  it('removes the like of the visitor and returns the new count as not liked', async () => {
    const { tourService, likeCallList } = createService({ hasLiked: true });

    await expect(tourService.unlike(TOUR_ID, VISITOR_ID)).resolves.toEqual({
      liked: false,
      likes: LIKES - 1,
    });
    expect(likeCallList).toEqual([`unlike ${TOUR_ID} by ${VISITOR_ID}`]);
  });

  it('answers TOUR_NOT_FOUND for a private tour, and writes nothing', async () => {
    const { tourService, likeCallList } = createService({
      storedTour: buildTour({ visibility: VISIBILITY.PRIVATE }),
    });

    await expect(tourService.unlike(TOUR_ID, VISITOR_ID)).rejects.toBeInstanceOf(
      TourNotFoundException,
    );
    expect(likeCallList).toEqual([]);
  });
});
