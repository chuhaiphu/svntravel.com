import { describe, expect, it } from '@jest/globals';

import { generatePeriodDateList } from './generate-period-date-list';

describe('generatePeriodDateList', () => {
  it('lists every day from the start to the end', () => {
    const dateList = generatePeriodDateList({ startDate: '2026-10-28', endDate: '2026-11-02' });

    expect(dateList).toEqual([
      '2026-10-28',
      '2026-10-29',
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
      '2026-11-02',
    ]);
  });

  it('lists one day when the period starts and ends on it', () => {
    expect(generatePeriodDateList({ startDate: '2026-10-14', endDate: '2026-10-14' })).toEqual([
      '2026-10-14',
    ]);
  });
});
