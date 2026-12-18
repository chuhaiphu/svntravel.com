import { describe, expect, it } from '@jest/globals';

import { generateWeekPeriod } from './generate-week-period';

describe('generateWeekPeriod', () => {
  it('runs from the Monday to the Sunday of the week', () => {
    expect(generateWeekPeriod('2026-10-14')).toEqual({
      startDate: '2026-10-12',
      endDate: '2026-10-18',
    });
  });

  it('crosses into the next year', () => {
    expect(generateWeekPeriod('2026-12-31')).toEqual({
      startDate: '2026-12-28',
      endDate: '2027-01-03',
    });
  });
});
