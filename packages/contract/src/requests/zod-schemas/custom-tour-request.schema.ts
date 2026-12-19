import { z } from 'zod';

import {
  generateSortParam,
  instantField,
  isCalendarFromNotLaterThanTo,
  paginationParamSchema,
  refineCreatedAtRange,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import {
  CUSTOM_TOUR_REQUEST_STATUS,
  HOTEL_STAR_RATING_MAX,
  ROOM_TYPE,
} from '../../constants/custom-tour-request.constant.js';
import { PROVINCE } from '../../constants/province.constant.js';
import { TRAVELER_COUNT_MAX } from '../../constants/tour.constant.js';
import { hasUniqueItemList } from '../utils/has-unique-item-list.js';

export const createCustomTourRequestSchema = z
  .strictObject({
    departureDate: z.iso.date({ error: 'Choose a departure date' }),
    returnDate: z.iso.date({ error: 'Choose a return date' }),
    adultCount: z
      .int({ error: 'Enter a whole number' })
      .min(1, { error: 'Add at least 1 adult' })
      .max(TRAVELER_COUNT_MAX, {
        error: `You can only add up to ${TRAVELER_COUNT_MAX} adults`,
      }),
    childCount: z
      .int({ error: 'Enter a whole number' })
      .min(0, { error: 'Children cannot be negative' })
      .max(TRAVELER_COUNT_MAX, {
        error: `You can only add up to ${TRAVELER_COUNT_MAX} children`,
      }),
    provinces: z
      .array(z.enum(PROVINCE))
      .refine(hasUniqueItemList, { error: 'Select each province only once' }),
    tourCategoryIdList: z
      .array(z.string().min(1))
      .refine(hasUniqueItemList, { error: 'Select each category only once' }),
    hotelStarRating: z
      .int({ error: 'Enter a whole number' })
      .min(1, { error: 'Rating must be at least 1 star' })
      .max(HOTEL_STAR_RATING_MAX, {
        error: `Rating must be at most ${HOTEL_STAR_RATING_MAX} stars`,
      })
      .nullish(),
    roomType: z.enum(ROOM_TYPE).nullish(),
    customerName: z.string().trim().min(1, { error: 'Enter your full name' }),
    customerEmail: z.email({ error: 'Enter an email address in the correct format' }),
    customerPhone: z.string().trim().min(1, { error: 'Enter your phone number' }),
    customerNote: z.string().trim().min(1).nullish(),
    captchaToken: z.string().min(1).max(2048).optional(),
  })
  .refine(
    ({ departureDate, returnDate }) => isCalendarFromNotLaterThanTo(departureDate, returnDate),
    { error: 'Choose a return date on or after the departure date', path: ['returnDate'] },
  );

export const updateCustomTourRequestSchema = z.strictObject({
  status: z.enum(CUSTOM_TOUR_REQUEST_STATUS).optional(),
  staffNote: z.string().trim().min(1).nullish(),
});

export const customTourRequestFilterSchema = z
  .strictObject({
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['customerName', 'departureDate', 'createdAt']),
    createdAtFrom: instantField,
    createdAtTo: instantField,
    status: z.enum(CUSTOM_TOUR_REQUEST_STATUS).optional(),
  })
  .superRefine(refineCreatedAtRange);
