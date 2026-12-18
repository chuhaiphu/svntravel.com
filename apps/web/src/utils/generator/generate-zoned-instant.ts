import type { TimeZone } from '@svntravel/contract';

import { calculateUtcOffsetInMinutes } from '@/utils/calculator/calculate-utc-offset-in-minutes';

import { generateZonedDateTime } from './generate-zoned-date-time';

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

/**
 * @param calendarDate - ISO calendar date `YYYY-MM-DD`, e.g. `'2026-10-26'`.
 * @param timeOfDay - 24-hour time `HH:mm`, e.g. `'08:00'`.
 * @param timeZone - An IANA time zone identifier from `TIME_ZONE_LIST`, e.g. `'Asia/Ho_Chi_Minh'`.
 *
 * @returns The UTC `Date` instant when the zone's clock displays that date and time, e.g.
 *   `new Date('2026-10-26T01:00:00.000Z')`.
 *
 * @example
 * generateZonedInstant('2026-10-26', '08:00', 'Asia/Ho_Chi_Minh');
 * // → new Date('2026-10-26T01:00:00.000Z')  08:00 at UTC+07:00 is 01:00 UTC
 *
 * generateZonedInstant('2026-10-26', '08:00', 'America/New_York');
 * // → new Date('2026-10-26T12:00:00.000Z')  08:00 at UTC-04:00 is 12:00 UTC
 *
 * generateZonedInstant('2026-03-08', '02:30', 'America/New_York');
 * // → new Date('2026-03-08T07:30:00.000Z')  Spring-forward gap: the clock jumps from 02:00 to 03:00,
 * //   so 02:30 never occurs and is resolved using the pre-transition offset (as 03:30 EDT)
 *
 * generateZonedInstant('2026-11-01', '01:30', 'America/New_York');
 * // → new Date('2026-11-01T05:30:00.000Z')  Fall-back ambiguity: 01:00 to 02:00 occurs twice,
 * //   and the first occurrence (EDT, UTC-04:00) is chosen
 */
export function generateZonedInstant(
  calendarDate: string,
  timeOfDay: string,
  timeZone: TimeZone,
): Date {
  // targetWallClock shape: "YYYY-MM-DDTHH:mm"
  // - "2026-10-26T08:00" <- from calendarDate: "2026-10-26", timeOfDay: "08:00" (Asia/Ho_Chi_Minh)
  // - "2026-03-08T05:00" <- from calendarDate: "2026-03-08", timeOfDay: "05:00" (America/New_York)
  const targetWallClock = `${calendarDate}T${timeOfDay}`;

  // Treat the local wall-clock time as if it were UTC to create a reference anchor.
  // wallClockAsUtc output (Date):
  // - 2026-10-26T08:00:00.000Z <- from targetWallClock: "2026-10-26T08:00"
  // - 2026-03-08T05:00:00.000Z <- from targetWallClock: "2026-03-08T05:00"
  const wallClockAsUtc = new Date(`${targetWallClock}:00.000Z`);
  const wallClockAsUtcMs = wallClockAsUtc.getTime();

  // Step 1: Read the zone's UTC offset 24 hours before and 24 hours after `wallClockAsUtc`.
  // Because `Intl` can only tell us a zone's offset when given an exact UTC instant,
  // we must guess the offset using nearby reference timestamps.
  // Why +/- 1 day? Every zone of `TIME_ZONE_LIST` is within +/- 14 hours of UTC,
  // so stepping 24 hours backward and forward guarantees the offset strictly before and strictly after
  // any DST transition happening on `calendarDate`.
  //
  // offsetBeforeInMinutes output (number):
  // - 420  (UTC+07:00) <- for Asia/Ho_Chi_Minh
  // - -300 (UTC-05:00) <- for America/New_York before DST spring-forward on 2026-03-08
  //
  // offsetAfterInMinutes output (number):
  // - 420  (UTC+07:00) <- for Asia/Ho_Chi_Minh
  // - -240 (UTC-04:00) <- for America/New_York after DST spring-forward on 2026-03-08
  const dayBeforeInstant = new Date(wallClockAsUtcMs - DAY_MS);
  const dayAfterInstant = new Date(wallClockAsUtcMs + DAY_MS);
  const offsetBeforeInMinutes = calculateUtcOffsetInMinutes(dayBeforeInstant, timeZone);
  const offsetAfterInMinutes = calculateUtcOffsetInMinutes(dayAfterInstant, timeZone);

  // Step 2: Subtract each offset from `wallClockAsUtc` to guess two candidate UTC instants.
  //
  // candidateBefore output (Date):
  // - 2026-10-26T01:00:00.000Z <- 2026-10-26T08:00:00.000Z minus +420 mins (Asia/Ho_Chi_Minh)
  // - 2026-03-08T10:00:00.000Z <- 2026-03-08T05:00:00.000Z minus -300 mins (America/New_York, pre-DST)
  //
  // candidateAfter output (Date):
  // - 2026-10-26T01:00:00.000Z <- 2026-10-26T08:00:00.000Z minus +420 mins (Asia/Ho_Chi_Minh)
  // - 2026-03-08T09:00:00.000Z <- 2026-03-08T05:00:00.000Z minus -240 mins (America/New_York, post-DST)
  const candidateBefore = new Date(wallClockAsUtcMs - offsetBeforeInMinutes * MINUTE_MS);
  const candidateAfter = new Date(wallClockAsUtcMs - offsetAfterInMinutes * MINUTE_MS);

  // Step 3: Convert both candidates back to local wall-clock strings in `timeZone`
  // to verify which one actually produces `targetWallClock`.
  //
  // candidateBeforeWallClock output:
  // - "2026-10-26T08:00" -> matches "2026-10-26T08:00" (isBeforeMatch = true)
  // - "2026-03-08T06:00" -> misses  "2026-03-08T05:00" (isBeforeMatch = false, shifted by DST)
  //
  // candidateAfterWallClock output:
  // - "2026-10-26T08:00" -> matches "2026-10-26T08:00" (isAfterMatch = true)
  // - "2026-03-08T05:00" -> matches "2026-03-08T05:00" (isAfterMatch = true)
  const candidateBeforeWallClock = generateZonedDateTime(candidateBefore, timeZone);
  const candidateAfterWallClock = generateZonedDateTime(candidateAfter, timeZone);
  const isBeforeMatch = candidateBeforeWallClock === targetWallClock;
  const isAfterMatch = candidateAfterWallClock === targetWallClock;

  // Step 4: Pick the winning candidate.
  // - Normal days (no DST change): both candidates are identical and both match -> returns `candidateBefore`.
  // - After a DST transition on the same day: `candidateBefore` misses, `candidateAfter` matches -> returns `candidateAfter`.
  // - Ambiguous repeated times (fall-back): both match -> prefers `candidateBefore` (first occurrence).
  // - Non-existent skipped times (spring-forward gap): neither matches -> falls back to `candidateBefore`
  //   (pushes the clock forward by the gap duration).
  if (!isBeforeMatch && isAfterMatch) {
    return candidateAfter;
  }

  return candidateBefore;
}
