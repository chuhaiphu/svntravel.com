/**
 * @param date - A calendar date, e.g. `'2026-10-05'`.
 * @returns `'dd/mm'` cut from the string with no time zone, e.g. `'05/10'`.
 *
 * @example
 * formatDayMonth('2026-10-05'); // → '05/10'
 */
export function formatDayMonth(date: string): string {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}
