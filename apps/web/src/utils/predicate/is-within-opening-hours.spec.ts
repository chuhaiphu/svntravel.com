import { describe, expect, it } from '@jest/globals';
import { DAY_OF_WEEK } from '@svntravel/contract';

import { isWithinOpeningHours } from './is-within-opening-hours';

const { MONDAY, FRIDAY, SUNDAY } = DAY_OF_WEEK;

describe('isWithinOpeningHours', () => {
  it.each([
    ['the minute before the opening', '2026-12-25T07:59', false],
    ['the opening', '2026-12-25T08:00', true],
    ['the last minute', '2026-12-25T19:59', true],
    ['the closing', '2026-12-25T20:00', false],
    ['a day without opening hours', '2026-12-26T12:00', false],
  ])('answers for %s of a Friday entry', (_case, zonedDateTime, isOpen) => {
    const openingHours = [{ dayOfWeek: [FRIDAY], opens: '08:00', closes: '20:00' }];

    expect(isWithinOpeningHours(openingHours, zonedDateTime)).toBe(isOpen);
  });

  it.each([
    ['before the opening on Friday', '2026-12-25T01:30', false],
    ['after the opening on Friday', '2026-12-25T23:59', true],
    ['after midnight on Saturday', '2026-12-26T01:59', true],
    ['the closing on Saturday', '2026-12-26T02:00', false],
    ['the evening of Saturday', '2026-12-26T18:00', false],
  ])(
    'answers for %s when a Friday entry runs past midnight',
    (_case, zonedDateTime, isOpen) => {
      const openingHours = [{ dayOfWeek: [FRIDAY], opens: '18:00', closes: '02:00' }];

      expect(isWithinOpeningHours(openingHours, zonedDateTime)).toBe(isOpen);
    },
  );

  it('keeps a Sunday entry open after midnight on Monday', () => {
    const openingHours = [{ dayOfWeek: [SUNDAY], opens: '18:00', closes: '02:00' }];

    expect(isWithinOpeningHours(openingHours, '2026-12-28T01:00')).toBe(true);
  });

  it('is open when one of several entries matches', () => {
    const openingHours = [
      { dayOfWeek: [MONDAY], opens: '08:00', closes: '12:00' },
      { dayOfWeek: [MONDAY], opens: '13:00', closes: '20:00' },
    ];

    expect(isWithinOpeningHours(openingHours, '2026-12-28T12:30')).toBe(false);
    expect(isWithinOpeningHours(openingHours, '2026-12-28T13:30')).toBe(true);
  });

  it('is closed without any entry', () => {
    expect(isWithinOpeningHours([], '2026-12-28T12:00')).toBe(false);
  });
});
