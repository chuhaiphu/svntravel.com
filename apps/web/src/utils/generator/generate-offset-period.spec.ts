import { describe, expect, it } from '@jest/globals';

import { generateOffsetPeriod } from './generate-offset-period';

describe('generateOffsetPeriod', () => {
  it('moves a week by seven days', () => {
    expect(
      generateOffsetPeriod({ startDate: '2026-10-12', endDate: '2026-10-18' }, -1),
    ).toEqual({ startDate: '2026-10-05', endDate: '2026-10-11' });
  });

  it('moves a whole month to the whole next month across the year', () => {
    expect(generateOffsetPeriod({ startDate: '2026-12-01', endDate: '2026-12-31' }, 1)).toEqual(
      { startDate: '2027-01-01', endDate: '2027-01-31' },
    );
  });

  it('moves a whole February to the whole of March', () => {
    expect(generateOffsetPeriod({ startDate: '2027-02-01', endDate: '2027-02-28' }, 1)).toEqual(
      { startDate: '2027-03-01', endDate: '2027-03-31' },
    );
  });

  it('moves any other period by its own length', () => {
    expect(generateOffsetPeriod({ startDate: '2026-10-14', endDate: '2026-10-23' }, 1)).toEqual(
      { startDate: '2026-10-24', endDate: '2026-11-02' },
    );
  });
});
