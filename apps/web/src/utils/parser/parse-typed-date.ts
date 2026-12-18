const TYPED_DATE_REGEX = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/;

/**
 * @param typedText - A date written day first, e.g. `'5-10-2026'`.
 * @returns The calendar date it names, e.g. `'2026-10-05'`, or `null` when it names no real day.
 *
 * @example
 * parseTypedDate('5-10-2026');  // → '2026-10-05'
 * parseTypedDate('31/02/2026'); // → null
 */
export function parseTypedDate(typedText: string): string | null {
  const match = TYPED_DATE_REGEX.exec(typedText.trim());
  if (!match) return null;

  const [, day, month, year] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  return isRealDate ? date.toISOString().slice(0, 10) : null;
}
