import { describe, expect, it } from '@jest/globals';

import { formatDurationDays } from './format-duration-days';

describe('formatDurationDays', () => {
  it.each([
    [0.5, 'Half day'],
    [1, '1 day'],
    [1.5, '1.5 days'],
    [3, '3 days'],
    [30, '30 days'],
  ])('prints %f days as %s', (durationDays, expected) => {
    expect(formatDurationDays(durationDays)).toBe(expected);
  });
});
