import { describe, expect, it } from '@jest/globals';

import { isSamePeriod } from './is-same-period';

describe('isSamePeriod', () => {
  it('matches the same start and end', () => {
    expect(
      isSamePeriod(
        { startDate: '2026-10-12', endDate: '2026-10-18' },
        { startDate: '2026-10-12', endDate: '2026-10-18' },
      ),
    ).toBe(true);
  });

  it('tells a week from the month that starts on the same date', () => {
    expect(
      isSamePeriod(
        { startDate: '2026-06-01', endDate: '2026-06-07' },
        { startDate: '2026-06-01', endDate: '2026-06-30' },
      ),
    ).toBe(false);
  });

  it('matches two periods with no end that start on the same date', () => {
    expect(isSamePeriod({ startDate: '2026-06-01' }, { startDate: '2026-06-01' })).toBe(true);
  });

  it('tells a period with no end from the day it starts on', () => {
    expect(
      isSamePeriod(
        { startDate: '2026-06-01' },
        { startDate: '2026-06-01', endDate: '2026-06-01' },
      ),
    ).toBe(false);
  });

  it('matches no period against no period', () => {
    expect(isSamePeriod(null, null)).toBe(true);
  });

  it('tells no period from a period', () => {
    expect(isSamePeriod(null, { startDate: '2026-06-01', endDate: '2026-06-07' })).toBe(false);
  });
});
