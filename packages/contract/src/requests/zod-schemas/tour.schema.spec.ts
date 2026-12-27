import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  createTourCategorySchema,
  createTourSchema,
  publicTourFilterSchema,
  replaceTourCategoriesSchema,
  tourFilterSchema,
  updateTourCategorySchema,
  updateTourSchema,
} from './tour.schema.js';
import { BLOCK_POSITION } from '../../constants/block-position.constant.js';
import { TOUR_CATEGORY_COUNT_MAX } from '../../constants/tour.constant.js';
import { VISIBILITY } from '../../constants/visibility.constant.js';

const CREATE_TOUR_INPUT = { title: 'Sa Pa Trekking' };

// The prices of the worked example in the plan: 2 adults and 1 child pay 7,980,000 VND.
const SA_PA_PRICE_INPUT = {
  adultPrice: 3_500_000,
  discountPrice: 2_990_000,
  childPrice: 2_000_000,
};

const ADDITIONAL_MEDIA = {
  video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.TOP },
  gallery: {
    imageUrls: ['https://cms-media.svntravel.com/media/muong-hoa-valley.jpg'],
    position: BLOCK_POSITION.BOTTOM,
  },
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssuePath = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? [] : result.error.issues[0].path;

const firstIssueCode = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].code;

describe('createTourCategorySchema', () => {
  it('accepts a category with a title alone', () => {
    expect(createTourCategorySchema.safeParse({ title: 'Northern Vietnam' }).success).toBe(
      true,
    );
  });

  it.each([
    ['kind', 'BLOG'],
    ['additionalMedia', {}],
  ])('refuses %s, which a tour category does not take', (field, value) => {
    const result = createTourCategorySchema.safeParse({
      title: 'Northern Vietnam',
      [field]: value,
    });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('updateTourCategorySchema', () => {
  it('accepts an additional media', () => {
    const result = updateTourCategorySchema.safeParse({ additionalMedia: ADDITIONAL_MEDIA });

    expect(result.success).toBe(true);
  });

  it('refuses a null additional media', () => {
    const result = updateTourCategorySchema.safeParse({ additionalMedia: null });

    expect(firstIssueCode(result)).toBe('invalid_type');
  });

  it.each([1, 8, null])('accepts a home position of %p', (homePosition) => {
    expect(updateTourCategorySchema.safeParse({ homePosition }).success).toBe(true);
  });

  it.each([
    [0, 'Position must be at least 1'],
    [9, 'Position must be at most 8'],
    [1.5, 'Enter a whole number'],
  ])('answers a home position of %p', (homePosition, message) => {
    const result = updateTourCategorySchema.safeParse({ homePosition });

    expect(firstIssueMessage(result)).toBe(message);
  });
});

describe('createTourSchema', () => {
  it('accepts a tour with a title alone', () => {
    expect(createTourSchema.safeParse(CREATE_TOUR_INPUT).success).toBe(true);
  });

  it.each([
    ['visibility', VISIBILITY.PUBLIC],
    ['additionalMedia', {}],
    ['kind', 'BLOG'],
  ])('refuses %s, which a new tour does not take', (field, value) => {
    const result = createTourSchema.safeParse({ ...CREATE_TOUR_INPUT, [field]: value });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });

  it('answers a discount price sent with an empty adult price', () => {
    const result = createTourSchema.safeParse({
      ...CREATE_TOUR_INPUT,
      adultPrice: null,
      discountPrice: 2_990_000,
    });

    expect(firstIssuePath(result)).toEqual(['discountPrice']);
    expect(firstIssueMessage(result)).toBe('Enter an adult price first');
  });
});

describe('updateTourSchema', () => {
  it('accepts the five sale columns of a priced tour', () => {
    const result = updateTourSchema.safeParse({
      ...SA_PA_PRICE_INPUT,
      durationDays: 3,
      homePosition: 1,
    });

    expect(result.success).toBe(true);
  });

  it('accepts a child price of 0, which means children travel free', () => {
    expect(updateTourSchema.safeParse({ childPrice: 0 }).success).toBe(true);
  });

  it('accepts null on the five sale columns', () => {
    const result = updateTourSchema.safeParse({
      durationDays: null,
      adultPrice: null,
      discountPrice: null,
      childPrice: null,
      homePosition: null,
    });

    expect(result.success).toBe(true);
  });

  it.each([0.5, 1.5, 30])('accepts a duration of %p days', (durationDays) => {
    expect(updateTourSchema.safeParse({ durationDays }).success).toBe(true);
  });

  it.each([
    [0, 'Duration must be at least 0.5 days'],
    [30.5, 'Duration must be at most 30 days'],
    [2.25, 'Enter whole or half days'],
  ])('answers a duration of %p days', (durationDays, message) => {
    expect(firstIssueMessage(updateTourSchema.safeParse({ durationDays }))).toBe(message);
  });

  it.each([
    ['adultPrice', 0, 'Price must be greater than 0'],
    ['adultPrice', 3_500_000.5, 'Enter a whole number'],
    ['discountPrice', 0, 'Price must be greater than 0'],
    ['childPrice', -1, 'Price cannot be negative'],
    ['childPrice', 2_147_483_648, 'Price must be at most 2147483647'],
  ])('answers %s sent as %p', (field, value, message) => {
    expect(firstIssueMessage(updateTourSchema.safeParse({ [field]: value }))).toBe(message);
  });

  it.each([
    [0, 'Position must be at least 1'],
    [9, 'Position must be at most 8'],
  ])('answers a home position of %p', (homePosition, message) => {
    expect(firstIssueMessage(updateTourSchema.safeParse({ homePosition }))).toBe(message);
  });

  it.each([3_500_000, 4_000_000])(
    'answers a discount price of %p against an adult price of 3,500,000',
    (discountPrice) => {
      const result = updateTourSchema.safeParse({ adultPrice: 3_500_000, discountPrice });

      expect(firstIssuePath(result)).toEqual(['discountPrice']);
      expect(firstIssueMessage(result)).toBe(
        'Discount price must be lower than the adult price',
      );
    },
  );

  it('answers a discount price sent with an empty adult price', () => {
    const result = updateTourSchema.safeParse({ adultPrice: null, discountPrice: 2_990_000 });

    expect(firstIssueMessage(result)).toBe('Enter an adult price first');
  });

  it('leaves a discount price sent alone to the stored adult price', () => {
    expect(updateTourSchema.safeParse({ discountPrice: 2_990_000 }).success).toBe(true);
  });

  it('refuses a null additional media', () => {
    const result = updateTourSchema.safeParse({ additionalMedia: null });

    expect(firstIssueCode(result)).toBe('invalid_type');
  });
});

describe('replaceTourCategoriesSchema', () => {
  const tourCategoryIdList = Array.from(
    { length: TOUR_CATEGORY_COUNT_MAX + 1 },
    (_, index) => `category-${index}`,
  );

  it(`accepts ${TOUR_CATEGORY_COUNT_MAX} categories`, () => {
    const result = replaceTourCategoriesSchema.safeParse({
      tourCategoryIdList: tourCategoryIdList.slice(1),
    });

    expect(result.success).toBe(true);
  });

  it('refuses one category more than the maximum', () => {
    const result = replaceTourCategoriesSchema.safeParse({ tourCategoryIdList });

    expect(firstIssueMessage(result)).toBe(
      `You can only add up to ${TOUR_CATEGORY_COUNT_MAX} categories`,
    );
  });
});

describe('tourFilterSchema', () => {
  it.each(['title', 'createdAt', 'updatedAt', 'views', 'likes', 'homePosition'])(
    'sorts by %p',
    (sortBy) => {
      expect(tourFilterSchema.safeParse({ sortBy }).success).toBe(true);
    },
  );

  it('refuses a kind, which a tour does not have', () => {
    expect(firstIssueCode(tourFilterSchema.safeParse({ kind: 'BLOG' }))).toBe(
      'unrecognized_keys',
    );
  });
});

describe('publicTourFilterSchema', () => {
  it('reads isPinned from the query string', () => {
    const result = publicTourFilterSchema.safeParse({
      isPinned: 'true',
      sortBy: 'homePosition',
    });

    expect(result.success && result.data.isPinned).toBe(true);
  });

  it('reads a comma-separated province list from the query string', () => {
    const result = publicTourFilterSchema.safeParse({ provinces: 'HA_NOI,HUE' });

    expect(result.success && result.data.provinces).toEqual(['HA_NOI', 'HUE']);
  });

  it('refuses a province outside the list', () => {
    const result = publicTourFilterSchema.safeParse({ provinces: 'HA_NOI,PARIS' });

    expect(firstIssueCode(result)).toBe('invalid_value');
  });

  it('refuses the author filter of the CMS list', () => {
    const result = publicTourFilterSchema.safeParse({ authorUserId: 'user-1' });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});
