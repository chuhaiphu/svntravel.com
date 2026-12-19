/**
 * @param durationDays - The length of a tour in days, a multiple of 0.5, e.g. `2.5`.
 * @returns `'Half day'` for 0.5, otherwise the number of days with its unit, e.g. `'2.5 days'`.
 *
 * @example
 * formatDurationDays(0.5); // → 'Half day'
 * formatDurationDays(1);   // → '1 day'
 * formatDurationDays(2.5); // → '2.5 days'
 */
export function formatDurationDays(durationDays: number): string {
  if (durationDays === 0.5) return 'Half day';
  if (durationDays === 1) return '1 day';

  return `${durationDays} days`;
}
