import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';

import { generateTreeOptionList, type TreeOptionSource } from './generate-tree-option-list';

/**
 * @param nodeList - Nodes with `id`, `parentId` and `title`, e.g.
 *   `[{ id: 'services', parentId: null, title: 'Services' }, { id: 'visa', parentId: 'services', title: 'Visa' }]`.
 * @param excludedIdSet - Ids the node may not take as its parent, e.g. `new Set(['visa'])`.
 * @returns `ROOT_PARENT_OPTION` first, then every other node labelled by its title path, e.g.
 *   `[{ value: 'NONE', label: 'None' }, { value: 'services', label: 'Services' }]`.
 *
 * @example
 * generateParentOptionList(
 *   [
 *     { id: 'services', parentId: null, title: 'Services' },
 *     { id: 'visa', parentId: 'services', title: 'Visa' },
 *   ],
 *   new Set(['visa']),
 * );
 * // → [{ value: 'NONE', label: 'None' }, { value: 'services', label: 'Services' }]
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
