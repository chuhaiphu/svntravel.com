import { describe, expect, it } from '@jest/globals';
import { TIME_ZONE_LIST } from '@svntravel/contract';

import { generateZonedDateTime } from './generate-zoned-date-time';

describe('generateZonedDateTime', () => {
  it.each([
    ['Asia/Ho_Chi_Minh', '2026-10-26T16:55:00.000Z', '2026-10-26T23:55'],
    ['Asia/Ho_Chi_Minh', '2026-10-26T17:00:00.000Z', '2026-10-27T00:00'],
    ['America/New_York', '2026-10-26T16:55:00.000Z', '2026-10-26T12:55'],
    ['America/New_York', '2026-12-26T16:55:00.000Z', '2026-12-26T11:55'],
    ['Asia/Kathmandu', '2026-10-27T01:05:00.000Z', '2026-10-27T06:50'],
    ['Africa/Abidjan', '2026-10-27T01:05:00.000Z', '2026-10-27T01:05'],
  ] as const)('%s reads %s as %s', (timeZone, instant, expected) => {
    expect(generateZonedDateTime(new Date(instant), timeZone)).toBe(expected);
  });

  it('drops the seconds', () => {
    expect(
      generateZonedDateTime(new Date('2026-10-26T16:55:59.999Z'), 'Asia/Ho_Chi_Minh'),
    ).toBe('2026-10-26T23:55');
  });

  it('reads every zone of TIME_ZONE_LIST', () => {
    const instant = new Date('2026-10-27T00:00:00.000Z');

    for (const timeZone of TIME_ZONE_LIST) {
      expect(generateZonedDateTime(instant, timeZone)).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
      );
    }
  });
});
