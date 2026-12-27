import { z } from 'zod';

import { additionalMediaField } from './_shared/additional-media.schema.js';
import {
  booleanField,
  generateSortParam,
  instantField,
  paginationParamSchema,
  refineCreatedAtRange,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import { richTextField } from './_shared/rich-text.schema.js';
import { hasResolvableSlug, slugField } from './_shared/slug.schema.js';
import { NUMBER_MAX_VALUE } from '../../constants/number-max-value.constant.js';
import { PROVINCE, PROVINCE_COUNT_MAX } from '../../constants/province.constant.js';
import {
  TOUR_CATEGORY_COUNT_MAX,
  TOUR_CATEGORY_HOME_POSITION_MAX,
  TOUR_DURATION_DAYS_MAX,
  TOUR_DURATION_DAYS_MIN,
  TOUR_DURATION_DAYS_STEP,
  TOUR_HOME_POSITION_MAX,
} from '../../constants/tour.constant.js';
import { VISIBILITY } from '../../constants/visibility.constant.js';

const tourCategoryFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  slug: slugField.optional(),
  content: richTextField.nullish(),
  parentId: z.string().min(1).nullish(),
  position: z
    .int({ error: 'Enter a whole number' })
    .min(0, { error: 'Position cannot be negative' })
    .max(NUMBER_MAX_VALUE.intColumn, {
      error: `Position must be at most ${NUMBER_MAX_VALUE.intColumn}`,
    })
    .optional(),
  mainImageUrl: z.url().nullish(),
  additionalMedia: additionalMediaField.optional(),
  homePosition: z
    .int({ error: 'Enter a whole number' })
    .min(1, { error: 'Position must be at least 1' })
    .max(TOUR_CATEGORY_HOME_POSITION_MAX, {
      error: `Position must be at most ${TOUR_CATEGORY_HOME_POSITION_MAX}`,
    })
    .nullish(),
});

// A new category takes this field from the default of its database column,
// and updateTourCategorySchema changes it later.
export const createTourCategorySchema = tourCategoryFields
  .omit({ additionalMedia: true })
  .refine(hasResolvableSlug, {
    error: 'Title cannot form a URL – enter a URL',
    path: ['title'],
  });

export const updateTourCategorySchema = tourCategoryFields.partial();

// A price in whole VND, since VND has no minor unit.
const priceField = z.int({ error: 'Enter a whole number' }).max(NUMBER_MAX_VALUE.intColumn, {
  error: `Price must be at most ${NUMBER_MAX_VALUE.intColumn}`,
});

const tourFields = z.strictObject({
  title: z.string().trim().min(1, { error: 'Enter a title' }),
  slug: slugField.optional(),
  content: richTextField.nullish(),
  provinces: z
    .array(z.enum(PROVINCE))
    .max(PROVINCE_COUNT_MAX, {
      error: `You can only add up to ${PROVINCE_COUNT_MAX} provinces`,
    })
    .optional(),
  visibility: z.enum(VISIBILITY).optional(),
  mainImageUrl: z.url().nullish(),
  additionalMedia: additionalMediaField.optional(),
  durationDays: z
    .number({ error: 'Enter a number' })
    .min(TOUR_DURATION_DAYS_MIN, {
      error: `Duration must be at least ${TOUR_DURATION_DAYS_MIN} days`,
    })
    .max(TOUR_DURATION_DAYS_MAX, {
      error: `Duration must be at most ${TOUR_DURATION_DAYS_MAX} days`,
    })
    .multipleOf(TOUR_DURATION_DAYS_STEP, { error: 'Enter whole or half days' })
    .nullish(),
  adultPrice: priceField.min(1, { error: 'Price must be greater than 0' }).nullish(),
  discountPrice: priceField.min(1, { error: 'Price must be greater than 0' }).nullish(),
  // A child price of 0 means children travel free.
  childPrice: priceField.min(0, { error: 'Price cannot be negative' }).nullish(),
  homePosition: z
    .int({ error: 'Enter a whole number' })
    .min(1, { error: 'Position must be at least 1' })
    .max(TOUR_HOME_POSITION_MAX, {
      error: `Position must be at most ${TOUR_HOME_POSITION_MAX}`,
    })
    .nullish(),
});

// A request that leaves out adultPrice keeps the stored price,
// so TourService compares discountPrice against that price.
// Here the two prices are compared only when the request sends both.
const refineDiscountPrice = (
  { adultPrice, discountPrice }: { adultPrice?: number | null; discountPrice?: number | null },
  ctx: z.RefinementCtx,
) => {
  if (discountPrice === undefined || discountPrice === null) return;
  if (adultPrice === null) {
    ctx.addIssue({
      code: 'custom',
      message: 'Enter an adult price first',
      path: ['discountPrice'],
    });
    return;
  }
  if (adultPrice !== undefined && discountPrice >= adultPrice) {
    ctx.addIssue({
      code: 'custom',
      message: 'Discount price must be lower than the adult price',
      path: ['discountPrice'],
    });
  }
};

// A new tour takes these two fields from the defaults of their database columns,
// and updateTourSchema changes them later.
export const createTourSchema = tourFields
  .omit({ visibility: true, additionalMedia: true })
  .refine(hasResolvableSlug, {
    error: 'Title cannot form a URL – enter a URL',
    path: ['title'],
  })
  .superRefine(refineDiscountPrice);

export const updateTourSchema = tourFields
  .partial()
  .extend({
    authorUserId: z.string().min(1).optional(),
  })
  .superRefine(refineDiscountPrice);

export const replaceTourCategoriesSchema = z.strictObject({
  tourCategoryIdList: z.array(z.string().min(1)).max(TOUR_CATEGORY_COUNT_MAX, {
    error: `You can only add up to ${TOUR_CATEGORY_COUNT_MAX} categories`,
  }),
});

// The query string holds every province in one parameter, e.g. `provinces=HA_NOI,HUE`.
const provinceListField = z
  .string()
  .transform((value) => value.split(','))
  .pipe(z.array(z.enum(PROVINCE)))
  .optional();

const tourRangeFieldSchema = {
  createdAtFrom: instantField,
  createdAtTo: instantField,
};

export const tourFilterSchema = z
  .strictObject({
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['title', 'createdAt', 'updatedAt', 'views', 'likes', 'homePosition']),
    ...tourRangeFieldSchema,
    tourCategoryId: z.string().min(1).optional(),
    provinces: provinceListField,
    authorUserId: z.string().min(1).optional(),
    visibility: z.enum(VISIBILITY).optional(),
    isPinned: booleanField,
  })
  .superRefine(refineCreatedAtRange);

export const publicTourFilterSchema = z
  .strictObject({
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['title', 'createdAt', 'views', 'likes', 'homePosition']),
    ...tourRangeFieldSchema,
    tourCategoryId: z.string().min(1).optional(),
    provinces: provinceListField,
    isPinned: booleanField,
  })
  .superRefine(refineCreatedAtRange);
