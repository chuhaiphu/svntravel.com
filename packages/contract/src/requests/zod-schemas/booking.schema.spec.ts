import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  bookingFilterSchema,
  createBookingSchema,
  updateBookingSchema,
} from './booking.schema.js';
import { BOOKING_STATUS } from '../../constants/booking.constant.js';
import { TRAVELER_COUNT_MAX } from '../../constants/tour.constant.js';

const CREATE_BOOKING_INPUT = {
  tourId: 'tour-uuid',
  departureDate: '2027-01-15',
  adultCount: 2,
  childCount: 1,
  customerName: 'Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 7700 900123',
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssueCode = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].code;

describe('createBookingSchema', () => {
  it('accepts a booking with no note', () => {
    expect(createBookingSchema.safeParse(CREATE_BOOKING_INPUT).success).toBe(true);
  });

  it.each([
    ['departureDate', '2027-02-30', 'Choose a departure date'],
    ['departureDate', '15/01/2027', 'Choose a departure date'],
    ['adultCount', 0, 'Add at least 1 adult'],
    [
      'adultCount',
      TRAVELER_COUNT_MAX + 1,
      `You can only add up to ${TRAVELER_COUNT_MAX} adults`,
    ],
    ['adultCount', 1.5, 'Enter a whole number'],
    ['childCount', -1, 'Children cannot be negative'],
    [
      'childCount',
      TRAVELER_COUNT_MAX + 1,
      `You can only add up to ${TRAVELER_COUNT_MAX} children`,
    ],
    ['customerName', '  ', 'Enter your full name'],
    ['customerEmail', 'emma@', 'Enter an email address in the correct format'],
    ['customerPhone', '  ', 'Enter your phone number'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = createBookingSchema.safeParse({ ...CREATE_BOOKING_INPUT, [field]: value });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it.each([
    ['status', BOOKING_STATUS.CONFIRMED],
    ['tourTitle', 'Sa Pa Trekking'],
    ['adultUnitPrice', 1],
  ])('refuses %s, which the API sets itself', (field, value) => {
    const result = createBookingSchema.safeParse({ ...CREATE_BOOKING_INPUT, [field]: value });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('updateBookingSchema', () => {
  it('accepts a status and a staff note', () => {
    const result = updateBookingSchema.safeParse({
      status: BOOKING_STATUS.CONFIRMED,
      staffNote: 'Called the customer on 18/12.',
    });

    expect(result.success).toBe(true);
  });

  it('accepts a cleared staff note', () => {
    expect(updateBookingSchema.safeParse({ staffNote: null }).success).toBe(true);
  });

  it.each([
    ['departureDate', '2027-01-20'],
    ['adultCount', 3],
    ['customerNote', 'Two vegetarian meals.'],
  ])('refuses %s, which keeps what the customer sent', (field, value) => {
    expect(firstIssueCode(updateBookingSchema.safeParse({ [field]: value }))).toBe(
      'unrecognized_keys',
    );
  });

  it('refuses a status outside the list', () => {
    expect(updateBookingSchema.safeParse({ status: 'PAID' }).success).toBe(false);
  });
});

describe('bookingFilterSchema', () => {
  it.each(['customerName', 'departureDate', 'createdAt'])('sorts by %p', (sortBy) => {
    expect(bookingFilterSchema.safeParse({ sortBy }).success).toBe(true);
  });

  it('rejects a sort field outside the list', () => {
    expect(bookingFilterSchema.safeParse({ sortBy: 'tourTitle' }).success).toBe(false);
  });

  it('narrows by tour and status together', () => {
    const result = bookingFilterSchema.safeParse({
      tourId: 'tour-uuid',
      status: BOOKING_STATUS.PENDING,
    });

    expect(result.success).toBe(true);
  });
});
