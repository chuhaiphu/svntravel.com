import { describe, expect, it } from '@jest/globals';

import { isDateInPeriod } from './is-date-in-period';

const period = { startDate: '2026-10-14', endDate: '2026-10-23' };

describe('isDateInPeriod', () => {
  it.each([
    ['the start', '2026-10-14', true],
    ['the end', '2026-10-23', true],
    ['the day before the start', '2026-10-13', false],
    ['the day after the end', '2026-10-24', false],
  ])('answers for %s', (_case, date, isInPeriod) => {
    expect(isDateInPeriod(date, period)).toBe(isInPeriod);
  });

  it.each([
    ['the start', '2026-10-14', true],
    ['a day of a later year', '2027-01-20', true],
    ['the day before the start', '2026-10-13', false],
  ])('answers for %s of a period with no end', (_case, date, isInPeriod) => {
    expect(isDateInPeriod(date, { startDate: '2026-10-14' })).toBe(isInPeriod);
  });
});
