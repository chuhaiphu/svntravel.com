import { describe, expect, it } from '@jest/globals';

import { formatWeekdayDate } from './format-weekday-date';

describe('formatWeekdayDate', () => {
  it.each([
    ['2026-10-12', 'Monday, 12-10-2026'],
    ['2026-10-17', 'Saturday, 17-10-2026'],
    ['2026-10-18', 'Sunday, 18-10-2026'],
  ])('prints %s as %s', (date, expected) => {
    expect(formatWeekdayDate(date)).toBe(expected);
  });
});
