import { describe, expect, it } from '@jest/globals';

import { formatHotelStarRating } from './format-hotel-star-rating';

describe('formatHotelStarRating', () => {
  it.each([
    [1, '1 star'],
    [3, '3 stars'],
    [5, '5 stars'],
  ])('writes %d as %s', (hotelStarRating, expected) => {
    expect(formatHotelStarRating(hotelStarRating)).toBe(expected);
  });
});
