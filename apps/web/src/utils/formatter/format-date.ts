import { BUSINESS_TIME_ZONE } from '@svntravel/contract';

const DATE_FORMATTER = new Intl.DateTimeFormat('vi-VN', {
  timeZone: BUSINESS_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/**
 * @param value - An ISO instant, e.g. `'2026-09-23T17:00:00.000Z'`.
 * @returns `'dd/mm/yyyy'` of its day in `BUSINESS_TIME_ZONE`, e.g. `'24/09/2026'`.
 *
 * @example
 * formatDate('2026-09-23T16:59:59.999Z'); // → '23/09/2026'
 * formatDate('2026-09-23T17:00:00.000Z'); // → '24/09/2026'  midnight in Vietnam
 */
export function formatDate(value: string): string {
  return DATE_FORMATTER.format(new Date(value));
}
