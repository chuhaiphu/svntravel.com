import type { TimeZone } from '@svntravel/contract';

import { calculateUtcOffsetInMinutes } from '@/utils/calculator/calculate-utc-offset-in-minutes';

const MINUTE_MS = 60_000;

/**
 * @param instant - e.g. `new Date('2026-10-26T16:55:00.000Z')`.
 * @param timeZone - An id of `TIME_ZONE_LIST`, e.g. `'Asia/Ho_Chi_Minh'`.
 * @returns The date and time the zone's clock shows at the instant, `YYYY-MM-DDTHH:mm`, e.g.
 *   `'2026-10-26T23:55'`.
 *
 * @example
 * generateZonedDateTime(new Date('2026-10-26T16:55:00.000Z'), 'Asia/Ho_Chi_Minh');
 * // → '2026-10-26T23:55'  16:55 UTC plus 7 hours
 *
 * generateZonedDateTime(new Date('2026-10-26T16:55:00.000Z'), 'America/New_York');
 * // → '2026-10-26T12:55'  16:55 UTC minus 4 hours, summer time
 */
export function generateZonedDateTime(instant: Date, timeZone: TimeZone): string {
  const offsetInMinutes = calculateUtcOffsetInMinutes(instant, timeZone);

  // The instant moved by the offset, so its UTC digits are the zone's clock.
  // shiftedInstant output:
  // 2026-10-26T23:55:00.000Z (Asia/Ho_Chi_Minh)
  // 2026-10-26T12:55:00.000Z (America/New_York)
  const shiftedInstant = new Date(instant.getTime() + offsetInMinutes * MINUTE_MS);

  return shiftedInstant.toISOString().slice(0, 16);
}
