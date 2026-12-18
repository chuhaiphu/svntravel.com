import { describe, expect, it } from '@jest/globals';

import { generateMonthPeriod } from './generate-month-period';

describe('generateMonthPeriod', () => {
  it('runs from the first to the last day of the month', () => {
    expect(generateMonthPeriod('2026-10-14')).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-31',
    });
  });

  it('ends a February on the 29th in a leap year', () => {
    expect(generateMonthPeriod('2028-02-10').endDate).toBe('2028-02-29');
  });
});
