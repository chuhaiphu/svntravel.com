import { describe, expect, it } from '@jest/globals';
import { TIME_ZONE_LIST } from '@svntravel/contract';

import { generateZonedDateTime } from './generate-zoned-date-time';
import { generateZonedInstant } from './generate-zoned-instant';

describe('generateZonedInstant', () => {
  it.each([
    ['Asia/Ho_Chi_Minh', '2026-10-26', '23:55', '2026-10-26T16:55:00.000Z'],
    ['Asia/Ho_Chi_Minh', '2026-05-01', '00:30', '2026-04-30T17:30:00.000Z'],
    ['Asia/Kathmandu', '2026-10-27', '08:00', '2026-10-27T02:15:00.000Z'],
    ['Africa/Abidjan', '2026-10-27', '08:00', '2026-10-27T08:00:00.000Z'],
    ['Pacific/Apia', '2026-01-01', '12:00', '2025-12-31T23:00:00.000Z'],
  ] as const)('%s reads %s %s at %s', (timeZone, calendarDate, timeOfDay, expected) => {
    expect(generateZonedInstant(calendarDate, timeOfDay, timeZone).toISOString()).toBe(
      expected,
    );
  });

  // Temporal's disambiguation 'compatible': a skipped wall clock moves forward by the gap.
  it.each([
    ['America/New_York', '2026-03-08', '02:30', '2026-03-08T07:30:00.000Z'],
    ['Australia/Lord_Howe', '2026-10-04', '02:15', '2026-10-03T15:45:00.000Z'],
    ['America/Santiago', '2026-09-06', '00:00', '2026-09-06T04:00:00.000Z'],
  ] as const)(
    '%s moves the skipped %s %s to %s',
    (timeZone, calendarDate, timeOfDay, expected) => {
      expect(generateZonedInstant(calendarDate, timeOfDay, timeZone).toISOString()).toBe(
        expected,
      );
    },
  );

  it('takes the first of a repeated hour', () => {
    expect(generateZonedInstant('2026-11-01', '01:30', 'America/New_York').toISOString()).toBe(
      '2026-11-01T05:30:00.000Z',
    );
  });

  it('reads back what generateZonedDateTime prints, in every zone of TIME_ZONE_LIST', () => {
    const instant = new Date('2026-10-27T03:00:00.000Z');

    for (const timeZone of TIME_ZONE_LIST) {
      const [calendarDate, timeOfDay] = generateZonedDateTime(instant, timeZone).split('T');

      expect(generateZonedInstant(calendarDate, timeOfDay, timeZone)).toEqual(instant);
    }
  });
});
