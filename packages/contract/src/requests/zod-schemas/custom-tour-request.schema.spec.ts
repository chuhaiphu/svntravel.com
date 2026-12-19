import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  createCustomTourRequestSchema,
  customTourRequestFilterSchema,
  updateCustomTourRequestSchema,
} from './custom-tour-request.schema.js';
import {
  CUSTOM_TOUR_REQUEST_STATUS,
  ROOM_TYPE,
} from '../../constants/custom-tour-request.constant.js';
import { PROVINCE } from '../../constants/province.constant.js';

const CREATE_CUSTOM_TOUR_REQUEST_INPUT = {
  departureDate: '2027-03-10',
  returnDate: '2027-03-20',
  adultCount: 2,
  childCount: 0,
  provinces: [PROVINCE.LAO_CAI, PROVINCE.TUYEN_QUANG],
  tourCategoryIdList: ['northern-vietnam-uuid', 'ha-giang-uuid'],
  hotelStarRating: 3,
  roomType: ROOM_TYPE.SUPERIOR,
  customerName: 'Lucas Martin',
  customerEmail: 'lucas@example.com',
  customerPhone: '+33 6 12 34 56 78',
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssuePath = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? [] : result.error.issues[0].path;

const firstIssueCode = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].code;

describe('createCustomTourRequestSchema', () => {
  it('accepts a request with every field', () => {
    expect(
      createCustomTourRequestSchema.safeParse(CREATE_CUSTOM_TOUR_REQUEST_INPUT).success,
    ).toBe(true);
  });

  it('accepts a request with no destination, category, hotel rating or room type', () => {
    const result = createCustomTourRequestSchema.safeParse({
      ...CREATE_CUSTOM_TOUR_REQUEST_INPUT,
      provinces: [],
      tourCategoryIdList: [],
      hotelStarRating: null,
      roomType: null,
    });

    expect(result.success).toBe(true);
  });

  it('accepts a return on the departure day', () => {
    const result = createCustomTourRequestSchema.safeParse({
      ...CREATE_CUSTOM_TOUR_REQUEST_INPUT,
      returnDate: CREATE_CUSTOM_TOUR_REQUEST_INPUT.departureDate,
    });

    expect(result.success).toBe(true);
  });

  it('answers a return date before the departure date', () => {
    const result = createCustomTourRequestSchema.safeParse({
      ...CREATE_CUSTOM_TOUR_REQUEST_INPUT,
      returnDate: '2027-03-09',
    });

    expect(firstIssuePath(result)).toEqual(['returnDate']);
    expect(firstIssueMessage(result)).toBe(
      'Choose a return date on or after the departure date',
    );
  });

  it.each([
    ['returnDate', '2027-02-30', 'Choose a return date'],
    ['provinces', [PROVINCE.LAO_CAI, PROVINCE.LAO_CAI], 'Select each province only once'],
    [
      'tourCategoryIdList',
      ['ha-giang-uuid', 'ha-giang-uuid'],
      'Select each category only once',
    ],
    ['hotelStarRating', 0, 'Rating must be at least 1 star'],
    ['hotelStarRating', 6, 'Rating must be at most 5 stars'],
    ['adultCount', 0, 'Add at least 1 adult'],
    ['customerEmail', 'lucas@', 'Enter an email address in the correct format'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = createCustomTourRequestSchema.safeParse({
      ...CREATE_CUSTOM_TOUR_REQUEST_INPUT,
      [field]: value,
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it.each([
    ['provinces', ['Lao Cai'], ['provinces', 0]],
    ['roomType', 'PENTHOUSE', ['roomType']],
  ])('refuses %s outside its list', (field, value, path) => {
    const result = createCustomTourRequestSchema.safeParse({
      ...CREATE_CUSTOM_TOUR_REQUEST_INPUT,
      [field]: value,
    });

    expect(firstIssuePath(result)).toEqual(path);
  });

  it('refuses the category titles, which the API reads from the category ids', () => {
    const result = createCustomTourRequestSchema.safeParse({
      ...CREATE_CUSTOM_TOUR_REQUEST_INPUT,
      tourCategoryTitles: ['Northern Vietnam'],
    });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('updateCustomTourRequestSchema', () => {
  it('accepts a status and a staff note', () => {
    const result = updateCustomTourRequestSchema.safeParse({
      status: CUSTOM_TOUR_REQUEST_STATUS.CANCELED,
      staffNote: 'The customer chose another agency.',
    });

    expect(result.success).toBe(true);
  });

  it('refuses a travel date, which keeps what the customer sent', () => {
    const result = updateCustomTourRequestSchema.safeParse({ returnDate: '2027-03-21' });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('customTourRequestFilterSchema', () => {
  it.each(['customerName', 'departureDate', 'createdAt'])('sorts by %p', (sortBy) => {
    expect(customTourRequestFilterSchema.safeParse({ sortBy }).success).toBe(true);
  });

  it('rejects a status outside the list', () => {
    expect(customTourRequestFilterSchema.safeParse({ status: 'DONE' }).success).toBe(false);
  });
});
