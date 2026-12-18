/**
 * @param date - A calendar date `YYYY-MM-DD`, e.g. `'2026-10-31'`.
 * @param dayOffset - Days to move, negative to go back, e.g. `1`.
 * @returns The calendar date that many days away, `YYYY-MM-DD`, e.g. `'2026-11-01'`.
 *
 * @example
 * generateOffsetDate('2026-10-31', 1);
 * // → '2026-11-01'  day 32 of October rolls into November
 *
 * generateOffsetDate('2026-01-01', -1);
 * // → '2025-12-31'  day 0 of January rolls back into the year before
 */
export function generateOffsetDate(date: string, dayOffset: number): string {
  const [year, month, day] = date.split('-').map(Number);

  // Date.UTC reads its arguments as a UTC clock and moves a day outside the month into the month
  // beside it, so no time zone and no month length enters the step.
  // offsetDayInstant output:
  // 2026-11-01T00:00:00.000Z (Date.UTC(2026, 9, 32))
  // 2025-12-31T00:00:00.000Z (Date.UTC(2026, 0, 0))
  const offsetDayMs = Date.UTC(year, month - 1, day + dayOffset);
  const offsetDayInstant = new Date(offsetDayMs);

  return offsetDayInstant.toISOString().slice(0, 10);
}
