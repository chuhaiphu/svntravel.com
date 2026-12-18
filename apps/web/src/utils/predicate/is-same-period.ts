import type { PickedPeriod } from '@/interfaces/calendar-interfaces';

/**
 * @param period - e.g. `{ startDate: '2026-06-01', endDate: '2026-06-07' }`, or `null` for no
 *   period, as a filter's "All" holds.
 * @param otherPeriod - e.g. `{ startDate: '2026-06-01', endDate: '2026-06-30' }`, or `null`.
 * @returns `true` when the two share both their start and their end, or when both are `null`.
 *
 * @example
 * isSamePeriod(
 *   { startDate: '2026-06-01', endDate: '2026-06-07' },
 *   { startDate: '2026-06-01', endDate: '2026-06-07' },
 * );
 * // → true
 *
 * isSamePeriod(
 *   { startDate: '2026-06-01', endDate: '2026-06-07' },
 *   { startDate: '2026-06-01', endDate: '2026-06-30' },
 * );
 * // → false  a week and a month that start on the same day
 *
 * isSamePeriod(
 *   { startDate: '2026-06-01' },
 *   { startDate: '2026-06-01', endDate: '2026-06-01' },
 * );
 * // → false  from a day on against that day alone
 *
 * isSamePeriod(null, { startDate: '2026-06-01', endDate: '2026-06-07' });
 * // → false  "all" against a week
 */
export function isSamePeriod(
  period: PickedPeriod | null,
  otherPeriod: PickedPeriod | null,
): boolean {
  if (period === null || otherPeriod === null) return period === otherPeriod;

  return period.startDate === otherPeriod.startDate && period.endDate === otherPeriod.endDate;
}
