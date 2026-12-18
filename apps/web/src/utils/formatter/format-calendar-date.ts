/**
 * @param date - A calendar date, e.g. `'2026-10-05'`.
 * @returns `'dd/mm/yyyy'` cut from the string with no time zone, e.g. `'05/10/2026'`.
 *
 * @example
 * formatCalendarDate('2026-10-05'); // → '05/10/2026'
 */
export function formatCalendarDate(date: string): string {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
}
