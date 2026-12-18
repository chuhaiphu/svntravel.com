/**
 * @param list - e.g. `['a', 'b', 'c', 'd']`.
 * @param fromIndex - The index of the item to move, e.g. `0`.
 * @param toIndex - The index it lands on, e.g. `3`.
 * @returns A new list with the item moved, the given list left as it is, e.g.
 *   `['b', 'c', 'd', 'a']`.
 *
 * @example
 * generateMovedList(['a', 'b', 'c', 'd'], 0, 3); // → ['b', 'c', 'd', 'a']
 * generateMovedList(['a', 'b', 'c', 'd'], 3, 0); // → ['d', 'a', 'b', 'c']
 */
export function generateMovedList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const movedList = [...list];
  const [movedItem] = movedList.splice(fromIndex, 1);
  movedList.splice(toIndex, 0, movedItem);
  return movedList;
}
