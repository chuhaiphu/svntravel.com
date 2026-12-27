import { BUSINESS_TIME_ZONE } from '@svntravel/contract';

import { generateZonedDateTime } from './generate-zoned-date-time';

/**
 * @param instant - e.g. `new Date('2026-09-23T17:00:00.000Z')`.
 * @returns Its calendar date in `BUSINESS_TIME_ZONE`, `YYYY-MM-DD`, e.g. `'2026-09-24'`.
 *
 * @example
 * generateCalendarDate(new Date('2026-09-23T16:59:59.999Z')); // Returns '2026-09-23'
 * generateCalendarDate(new Date('2026-09-23T17:00:00.000Z'));
 * // Returns '2026-09-24', because 17:00 in UTC is midnight in Vietnam
 */
export function generateCalendarDate(instant: Date): string {
  return generateZonedDateTime(instant, BUSINESS_TIME_ZONE).slice(0, 10);
}
