/**
 * @param date - A calendar date, e.g. `'2026-01-31'`.
 * @param monthOffset - Months to move, negative to go back, e.g. `1`.
 * @returns The same day that many months away, or that month's last day when the month is
 *   shorter, e.g. `'2026-02-28'`.
 *
 * @example
 * generateOffsetMonth('2026-10-14', 1);   // → '2026-11-14'
 * generateOffsetMonth('2026-01-31', 1);   // → '2026-02-28'  February ends on the 28th
 * generateOffsetMonth('2026-10-14', -12); // → '2025-10-14'
 */
export function generateOffsetMonth(date: string, monthOffset: number): string {
  const [year, month, day] = date.split('-').map(Number);
  const lastDayOfTargetMonth = new Date(Date.UTC(year, month + monthOffset, 0)).getUTCDate();

  return new Date(Date.UTC(year, month - 1 + monthOffset, Math.min(day, lastDayOfTargetMonth)))
    .toISOString()
    .slice(0, 10);
}
