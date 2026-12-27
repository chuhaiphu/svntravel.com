/**
 * @param paramMap - Values by name, e.g. `{ page: 2, search: '', isActive: true }`.
 *   A list becomes one parameter with encoded commas,
 *   e.g. `{ provinces: ['HA_NOI', 'HUE'] }` becomes `provinces=HA_NOI%2CHUE`.
 * @returns A query string without the `undefined`, `null` and `''` values, keeping `false` and
 *   `0`, e.g. `'?page=2&isActive=true'`; `''` when nothing is left.
 *
 * @example
 * generateFilterQueryString({ page: 2, search: '', isActive: true }); // → '?page=2&isActive=true'
 * generateFilterQueryString({ isActive: false });                    // → '?isActive=false'
 * generateFilterQueryString({ search: undefined });                  // → ''
 */
export function generateFilterQueryString(
  paramMap: Record<string, string | number | boolean | string[] | undefined | null>,
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(paramMap)) {
    const paramValue = Array.isArray(value) ? value.join(',') : value;
    if (paramValue === undefined || paramValue === null || paramValue === '') continue;

    searchParams.set(key, String(paramValue));
  }

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : '';
}
