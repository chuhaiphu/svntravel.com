import { describe, expect, it } from '@jest/globals';

import { generateWeekStartDate } from './generate-week-start-date';

describe('generateWeekStartDate', () => {
  it.each([
    ['a Monday', '2026-10-12'],
    ['a Wednesday', '2026-10-14'],
    ['a Sunday', '2026-10-18'],
  ])('finds the Monday of the week around %s', (_case, date) => {
    expect(generateWeekStartDate(date)).toBe('2026-10-12');
  });

  it('reaches back into the previous year', () => {
    expect(generateWeekStartDate('2027-01-03')).toBe('2026-12-28');
  });
});
