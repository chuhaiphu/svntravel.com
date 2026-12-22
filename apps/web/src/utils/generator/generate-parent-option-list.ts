import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';

import { generateTreeOptionList, type TreeOptionSource } from './generate-tree-option-list';

/**
 * @param nodeList - Nodes with `id`, `parentId` and `title`, e.g.
 *   `[{ id: 'destinations', parentId: null, title: 'Destinations' }, { id: 'north', parentId: 'destinations', title: 'North' }]`.
 * @param excludedIdSet - Ids the node may not take as its parent, e.g. `new Set(['north'])`.
 * @returns `ROOT_PARENT_OPTION` first, then every other node labelled by its title path, e.g.
 *   `[{ value: 'NONE', label: 'None' }, { value: 'destinations', label: 'Destinations' }]`.
 *
 * @example
 * generateParentOptionList(
 *   [
 *     { id: 'destinations', parentId: null, title: 'Destinations' },
 *     { id: 'north', parentId: 'destinations', title: 'North' },
 *   ],
 *   new Set(['north']),
 * );
 * // → [{ value: 'NONE', label: 'None' }, { value: 'destinations', label: 'Destinations' }]
 */
export function generateParentOptionList<T extends TreeOptionSource>(
  nodeList: T[],
  excludedIdSet: Set<string>,
): { value: string; label: string }[] {
  const nodeOptionList = generateTreeOptionList(nodeList).filter(
    (option) => !excludedIdSet.has(option.value),
  );

  return [ROOT_PARENT_OPTION, ...nodeOptionList];
}
