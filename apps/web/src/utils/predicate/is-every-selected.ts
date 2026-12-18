/**
 * @param entryList - e.g. `[{ id: 'ha-giang' }, { id: 'sa-pa' }]`.
 * @param selectedIdSet - e.g. `new Set(['ha-giang', 'sa-pa'])`.
 * @returns `true` when the set holds every entry's id; `false` for an empty list.
 *
 * @example
 * isEverySelected([{ id: 'ha-giang' }, { id: 'sa-pa' }], new Set(['ha-giang', 'sa-pa']));
 * // → true
 *
 * isEverySelected([{ id: 'ha-giang' }, { id: 'sa-pa' }], new Set(['ha-giang']));
 * // → false
 *
 * isEverySelected([], new Set(['ha-giang']));
 * // → false
 */
export function isEverySelected(
  entryList: { id: string }[],
  selectedIdSet: Set<string>,
): boolean {
  return entryList.length > 0 && entryList.every((entry) => selectedIdSet.has(entry.id));
}
