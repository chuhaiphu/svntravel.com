import type { PickedPeriod } from '@/interfaces/calendar-interfaces';

/**
 * @param date - A calendar date, e.g. `'2026-10-23'`.
 * @param period - e.g. `{ startDate: '2026-10-14', endDate: '2026-10-23' }`,
 *   or `{ startDate: '2026-10-14' }` for a period with no end.
 * @returns `true` when the date is one of the period's days, its two ends included.
 *
 * @example
 * isDateInPeriod('2026-10-23', { startDate: '2026-10-14', endDate: '2026-10-23' });
 * // → true
 *
 * isDateInPeriod('2026-10-24', { startDate: '2026-10-14', endDate: '2026-10-23' });
 * // → false
 *
 * isDateInPeriod('2027-01-20', { startDate: '2026-10-14' });
 * // → true
 */
export function isDateInPeriod(date: string, { startDate, endDate }: PickedPeriod): boolean {
  const isAfterEnd = endDate !== undefined && date > endDate;

  return date >= startDate && !isAfterEnd;
}
