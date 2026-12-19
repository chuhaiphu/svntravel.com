import { describe, expect, it } from '@jest/globals';

import { formatTravelerCount } from './format-traveler-count';

describe('formatTravelerCount', () => {
  it.each([
    [2, 1, '2 adults, 1 child'],
    [4, 0, '4 adults'],
    [1, 2, '1 adult, 2 children'],
    [1, 0, '1 adult'],
  ])('prints %i adults and %i children as %s', (adultCount, childCount, expected) => {
    expect(formatTravelerCount({ adultCount, childCount })).toBe(expected);
  });
});
