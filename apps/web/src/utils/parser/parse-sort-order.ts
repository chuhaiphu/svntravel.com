import type { SortOrder } from '@svntravel/contract';

const SORT_ORDER_LIST: SortOrder[] = ['asc', 'desc'];

/**
 * @param value - A `sortOrder` URL search param, e.g. `'desc'`.
 * @returns The sort order it names, e.g. `'desc'`, or `undefined` for any other value.
 *
 * @example
 * parseSortOrder('desc');    // → 'desc'
 * parseSortOrder('DESC');    // → undefined
 * parseSortOrder(undefined); // → undefined
 */
export function parseSortOrder(value?: string): SortOrder | undefined {
  return SORT_ORDER_LIST.find((sortOrder) => sortOrder === value);
}
