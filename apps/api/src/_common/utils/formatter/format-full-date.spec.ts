import { describe, expect, it } from '@jest/globals';

import { formatFullDate } from './format-full-date.js';

describe('formatFullDate', () => {
  it.each([
    ['2027-04-03', 'Saturday, April 3, 2027'],
    ['2026-12-31', 'Thursday, December 31, 2026'],
    ['2028-02-29', 'Tuesday, February 29, 2028'],
  ])('writes %s as %s', (date, formattedDate) => {
    expect(formatFullDate(date)).toBe(formattedDate);
  });
});
