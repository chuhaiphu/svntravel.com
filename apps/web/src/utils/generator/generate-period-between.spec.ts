import { describe, expect, it } from '@jest/globals';

import { generatePeriodBetween } from './generate-period-between';

describe('generatePeriodBetween', () => {
  it('starts on the earlier date whichever comes first', () => {
    expect(generatePeriodBetween('2026-10-23', '2026-10-14')).toEqual({
      startDate: '2026-10-14',
      endDate: '2026-10-23',
    });
  });

  it('is one day when both dates are the same', () => {
    expect(generatePeriodBetween('2026-10-14', '2026-10-14')).toEqual({
      startDate: '2026-10-14',
      endDate: '2026-10-14',
    });
  });
});
