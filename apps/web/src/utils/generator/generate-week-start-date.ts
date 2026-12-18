import { generateIsoWeekday } from './generate-iso-weekday';
import { generateOffsetDate } from './generate-offset-date';

/**
 * @param date - A calendar date, e.g. `'2026-10-14'` (a Wednesday).
 * @returns The Monday on or before it, e.g. `'2026-10-12'`.
 *
 * @example
 * generateWeekStartDate('2026-10-14'); // → '2026-10-12'
 * generateWeekStartDate('2026-10-12'); // → '2026-10-12'  a Monday starts its own week
 * generateWeekStartDate('2027-01-03'); // → '2026-12-28'  back into the year before
 */
export function generateWeekStartDate(date: string): string {
  return generateOffsetDate(date, 1 - generateIsoWeekday(date));
}
