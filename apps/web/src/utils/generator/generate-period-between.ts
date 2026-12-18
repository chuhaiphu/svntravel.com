import type { Period } from '@/interfaces/calendar-interfaces';

/**
 * @param date - One end, e.g. `'2026-10-23'`.
 * @param otherDate - The other end, e.g. `'2026-10-14'`.
 * @returns The period that starts on the earlier date, e.g.
 *   `{ startDate: '2026-10-14', endDate: '2026-10-23' }`.
 *
 * @example
 * generatePeriodBetween('2026-10-23', '2026-10-14');
 * // → { startDate: '2026-10-14', endDate: '2026-10-23' }
 *
 * generatePeriodBetween('2026-10-14', '2026-10-14');
 * // → { startDate: '2026-10-14', endDate: '2026-10-14' }  one day
 */
export function generatePeriodBetween(date: string, otherDate: string): Period {
  return date <= otherDate
    ? { startDate: date, endDate: otherDate }
    : { startDate: otherDate, endDate: date };
}
