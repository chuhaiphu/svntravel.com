import { z } from 'zod';

import {
  generateSortParam,
  instantField,
  paginationParamSchema,
  refineCreatedAtRange,
  searchParamSchema,
} from './_shared/collection-param.schema.js';
import { BOOKING_STATUS } from '../../constants/booking.constant.js';
import { TRAVELER_COUNT_MAX } from '../../constants/tour.constant.js';

export const createBookingSchema = z.strictObject({
  tourId: z.string().min(1),
  departureDate: z.iso.date({ error: 'Choose a departure date' }),
  adultCount: z
    .int({ error: 'Enter a whole number' })
    .min(1, { error: 'Add at least 1 adult' })
    .max(TRAVELER_COUNT_MAX, { error: `You can only add up to ${TRAVELER_COUNT_MAX} adults` }),
  childCount: z
    .int({ error: 'Enter a whole number' })
    .min(0, { error: 'Children cannot be negative' })
    .max(TRAVELER_COUNT_MAX, {
      error: `You can only add up to ${TRAVELER_COUNT_MAX} children`,
    }),
  customerName: z.string().trim().min(1, { error: 'Enter your full name' }),
  customerEmail: z.email({ error: 'Enter an email address in the correct format' }),
  customerPhone: z.string().trim().min(1, { error: 'Enter your phone number' }),
  customerNote: z.string().trim().min(1).nullish(),
  captchaToken: z.string().min(1).max(2048).optional(),
});

export const updateBookingSchema = z.strictObject({
  status: z.enum(BOOKING_STATUS).optional(),
  staffNote: z.string().trim().min(1).nullish(),
});

export const bookingFilterSchema = z
  .strictObject({
    ...paginationParamSchema,
    ...searchParamSchema,
    ...generateSortParam(['customerName', 'departureDate', 'createdAt']),
    createdAtFrom: instantField,
    createdAtTo: instantField,
    tourId: z.string().min(1).optional(),
    status: z.enum(BOOKING_STATUS).optional(),
  })
  .superRefine(refineCreatedAtRange);
