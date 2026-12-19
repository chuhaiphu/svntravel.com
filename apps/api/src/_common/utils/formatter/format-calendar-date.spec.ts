import { describe, expect, it } from '@jest/globals';

import { formatCalendarDate } from './format-calendar-date.js';

describe('formatCalendarDate', () => {
  it.each([
    ['2027-01-15', '15/01/2027'],
    ['2026-12-31', '31/12/2026'],
  ])('writes %s as %s', (date, formattedDate) => {
    expect(formatCalendarDate(date)).toBe(formattedDate);
  });
});
