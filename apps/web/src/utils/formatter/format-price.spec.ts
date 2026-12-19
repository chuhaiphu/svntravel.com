import { describe, expect, it } from '@jest/globals';

import { formatPrice } from './format-price';

describe('formatPrice', () => {
  it.each([
    [7_980_000, '7,980,000'],
    [2_990_000, '2,990,000'],
    [500, '500'],
    [0, '0'],
  ])('prints %i VND as %s', (price, expected) => {
    expect(formatPrice(price)).toBe(expected);
  });
});
