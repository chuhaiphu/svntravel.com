import { describe, expect, it } from '@jest/globals';

import { calculateUtcOffsetInMinutes } from './calculate-utc-offset-in-minutes';

describe('calculateUtcOffsetInMinutes', () => {
  it.each([
    ['Asia/Ho_Chi_Minh', '2026-10-27T01:00:00.000Z', 420],
    ['Asia/Kathmandu', '2026-10-27T01:00:00.000Z', 345],
    ['Africa/Abidjan', '2026-10-27T01:00:00.000Z', 0],
    ['America/New_York', '2026-10-27T01:00:00.000Z', -240],
    ['America/New_York', '2026-12-27T01:00:00.000Z', -300],
    ['America/St_Johns', '2026-12-27T01:00:00.000Z', -210],
  ] as const)('%s at %s is %s', (timeZone, instant, expected) => {
    expect(calculateUtcOffsetInMinutes(new Date(instant), timeZone)).toBe(expected);
  });
});
