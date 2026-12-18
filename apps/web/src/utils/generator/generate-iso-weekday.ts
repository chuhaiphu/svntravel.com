/**
 * @param date - A calendar date, e.g. `'2026-10-14'`.
 * @returns The ISO 8601 weekday, Monday 1 to Sunday 7, e.g. `3` for that Wednesday.
 *
 * @example
 * generateIsoWeekday('2026-10-12'); // → 1  Monday
 * generateIsoWeekday('2026-10-18'); // → 7  Sunday, where `getUTCDay()` gives 0
 */
export function generateIsoWeekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
}
