import type { TimeZone } from '@svntravel/contract';

// MDN, `Date.prototype.toLocaleDateString()`: "When the method is called many times with
// the same arguments, it is better to create an `Intl.DateTimeFormat` object and use its
// `format()` method".
// Due to the fact that ES modules are evaluated only once,
// this module-level Map acts as a singleton cache shared across all imports.
const intlDateTimeFormatterByZoneMap = new Map<TimeZone, Intl.DateTimeFormat>();

/**
 * @param instant - e.g. `new Date('2026-10-27T01:00:00.000Z')`.
 * @param timeZone - An id of `TIME_ZONE_LIST`, e.g. `'Asia/Ho_Chi_Minh'`.
 * @returns The minutes the zone's clock reads ahead of UTC at that instant, e.g. `420` (UTC+07:00).
 *   Positive when the clock is ahead of UTC, negative when it is behind, `0` when it reads UTC.
 *
 * @example
 * calculateUtcOffsetInMinutes(new Date('2026-10-27T01:00:00.000Z'), 'Asia/Ho_Chi_Minh');
 * // → 420   the clock reads 27/10 08:00, 7 hours ahead of UTC
 *
 * calculateUtcOffsetInMinutes(new Date('2026-10-27T01:00:00.000Z'), 'Africa/Abidjan');
 * // → 0     the clock reads 27/10 01:00, as UTC does
 *
 * calculateUtcOffsetInMinutes(new Date('2026-10-27T01:00:00.000Z'), 'America/New_York');
 * // → -240  the clock reads 26/10 21:00, 4 hours behind UTC in summer time
 *
 * calculateUtcOffsetInMinutes(new Date('2026-12-27T01:00:00.000Z'), 'America/New_York');
 * // → -300  the clock reads 26/12 20:00, 5 hours behind UTC once summer time ends on 01/11
 */
export function calculateUtcOffsetInMinutes(instant: Date, timeZone: TimeZone): number {
  // Reuse the cached formatter for this timezone if already set in the map.
  let offsetFormatter = intlDateTimeFormatterByZoneMap.get(timeZone);
  if (!offsetFormatter) {
    offsetFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'longOffset',
    });
    intlDateTimeFormatterByZoneMap.set(timeZone, offsetFormatter);
  }

  // formattedDate output:
  // "10/27/2026, GMT+07:00"
  // "12/26/2026, GMT-05:00"
  // "10/27/2026, GMT+00:00" (at UTC, on Node 24.19, Chrome 152 and macOS JavaScriptCore)
  // "10/27/2026, GMT"       (at UTC, on Node 20.17 and 22.19)
  const formattedDate = offsetFormatter.format(instant);

  // dateAndOffsetParts output:
  // ["10/27/2026, ", "+07:00"]
  // ["10/27/2026, ", "+00:00"] (at UTC, on Node 24.19, Chrome 152 and macOS JavaScriptCore)
  // ["10/27/2026, ", ""]       (at UTC, on Node 20.17 and 22.19)
  const dateAndOffsetParts = formattedDate.split('GMT');

  const offsetText = dateAndOffsetParts[1]; // "+07:00" | "-05:00" | "+00:00" | "" | undefined
  if (!offsetText) return 0;

  const sign = offsetText.startsWith('-') ? -1 : 1;
  const [hours, minutes] = offsetText.slice(1).split(':').map(Number);
  return sign * (hours * 60 + minutes);
}
