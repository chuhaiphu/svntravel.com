import { generatePermissionCellKey } from './generate-permission-cell-key.js';
import { generateRequiredPermissionCellList } from './generate-required-permission-cell-list.js';

/**
 * @param previousCellKeySet - The ticked cells before one change, e.g. `new Set(['READ:MENU'])`.
 * @param nextCellKeySet - The ticked cells right after it, e.g.
 *   `new Set(['READ:MENU', 'UPDATE:TOPIC'])`.
 * @returns The ticked cells to keep: a cell just added brings the cells it requires
 *   (`generateRequiredPermissionCellList`), and a cell just removed takes away every cell that
 *   requires it, e.g. `new Set(['READ:MENU', 'UPDATE:TOPIC', 'READ:TOPIC'])`.
 *
 * @example
 * generatePermissionCellKeySet(
 *   new Set(['READ:MENU']),
 *   new Set(['READ:MENU', 'UPDATE:TOPIC']),
 * );
 * // → Set { 'READ:MENU', 'UPDATE:TOPIC', 'READ:TOPIC' }
 *
 * generatePermissionCellKeySet(
 *   new Set(['READ:TOPIC', 'UPDATE:TOPIC', 'DELETE:TOPIC', 'READ:MENU']),
 *   new Set(['UPDATE:TOPIC', 'DELETE:TOPIC', 'READ:MENU']),
 * );
 * // → Set { 'READ:MENU' }  both other cells require READ:TOPIC
 */
export const generatePermissionCellKeySet = (
  previousCellKeySet: ReadonlySet<string>,
  nextCellKeySet: ReadonlySet<string>,
): Set<string> => {
  const resultCellKeySet = new Set(nextCellKeySet);

  const addedCellKeyList = [...nextCellKeySet].filter(
    (cellKey) => !previousCellKeySet.has(cellKey),
  );
  for (const addedCellKey of addedCellKeyList) {
    const [action, resource] = addedCellKey.split(':');
    const requiredCellList = generateRequiredPermissionCellList({ action, resource });

    for (const requiredCell of requiredCellList) {
      const requiredCellKey = generatePermissionCellKey(requiredCell);
      resultCellKeySet.add(requiredCellKey);
    }
  }

  const removedCellKeyList = [...previousCellKeySet].filter(
    (cellKey) => !nextCellKeySet.has(cellKey),
  );
  const resultCellKeyList = [...resultCellKeySet];
  for (const resultCellKey of resultCellKeyList) {
    const [action, resource] = resultCellKey.split(':');
    const requiredCellList = generateRequiredPermissionCellList({ action, resource });
    const requiredCellKeyList = requiredCellList.map(generatePermissionCellKey);

    const hasRemovedRequiredCell = requiredCellKeyList.some((requiredCellKey) =>
      removedCellKeyList.includes(requiredCellKey),
    );
    if (hasRemovedRequiredCell) resultCellKeySet.delete(resultCellKey);
  }

  return resultCellKeySet;
};
