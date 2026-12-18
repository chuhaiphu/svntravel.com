import { describe, expect, it } from '@jest/globals';

import { generatePeriodGrid } from './generate-period-grid';

describe('generatePeriodGrid', () => {
  it('starts on the Monday on or before the start and ends on the Sunday on or after the end', () => {
    const periodGrid = generatePeriodGrid({ startDate: '2026-10-14', endDate: '2026-10-23' });

    expect(periodGrid).toHaveLength(2);
    expect(periodGrid[0][0]).toBe('2026-10-12');
    expect(periodGrid.at(-1)?.at(-1)).toBe('2026-10-25');
  });

  it.each([
    ['five weeks', '2026-10-01', '2026-10-31', 5],
    ['six weeks', '2026-08-01', '2026-08-31', 6],
    ['four weeks for a February that starts on a Monday', '2027-02-01', '2027-02-28', 4],
  ])('lays out %s', (_case, startDate, endDate, weekCount) => {
    const periodGrid = generatePeriodGrid({ startDate, endDate });

    expect(periodGrid).toHaveLength(weekCount);
    expect(periodGrid.every((week) => week.length === 7)).toBe(true);
  });
});
