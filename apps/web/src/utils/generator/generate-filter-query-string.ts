/**
 * @param paramMap - Values by name, e.g. `{ page: 2, search: '', isActive: true }`.
 * @returns A query string without the `undefined`, `null` and `''` values, keeping `false` and
 *   `0`, e.g. `'?page=2&isActive=true'`; `''` when nothing is left.
 *
 * @example
 * generateFilterQueryString({ page: 2, search: '', isActive: true }); // → '?page=2&isActive=true'
 * generateFilterQueryString({ isActive: false });                    // → '?isActive=false'
 * generateFilterQueryString({ search: undefined });                  // → ''
 */
export function generateFilterQueryString(
  paramMap: Record<string, string | number | boolean | undefined | null>,
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(paramMap)) {
    if (value === undefined || value === null || value === '') continue;

    searchParams.set(key, String(value));
  }

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : '';
}
