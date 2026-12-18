import type { PermissionCell } from './expand-permission-cells.js';
import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  PERMISSION_RESOURCE_PARENT_MAP,
} from './permission.constant.js';

/**
 * @param cell - e.g. `{ action: 'UPDATE', resource: 'TOPIC' }`.
 * @returns The `READ` cells a role must hold to hold this cell: `READ` of the same resource for any
 *   cell other than `READ`, `READ` of the parent for a cell of a part
 *   (`PERMISSION_RESOURCE_PARENT_MAP`), and `READ USER_ROLE` for `CREATE USER`, whose form picks a
 *   role, e.g. `[{ action: 'READ', resource: 'TOPIC' }]`.
 *
 * @example
 * generateRequiredPermissionCellList({ action: 'READ', resource: 'TOPIC' });
 * // → []
 *
 * generateRequiredPermissionCellList({ action: 'UPDATE', resource: 'TOPIC' });
 * // → [{ action: 'READ', resource: 'TOPIC' }]
 *
 * generateRequiredPermissionCellList({ action: 'CREATE', resource: 'USER' });
 * // → [{ action: 'READ', resource: 'USER' }, { action: 'READ', resource: 'USER_ROLE' }]
 */
export const generateRequiredPermissionCellList = (cell: PermissionCell): PermissionCell[] => {
  const requiredCellList: PermissionCell[] = [];

  const isReadCell = cell.action === PERMISSION_ACTION.READ;
  if (!isReadCell) {
    const sameResourceReadCell = { action: PERMISSION_ACTION.READ, resource: cell.resource };
    requiredCellList.push(sameResourceReadCell);
  }

  const parentResource = PERMISSION_RESOURCE_PARENT_MAP[cell.resource];
  if (parentResource) {
    const parentReadCell = { action: PERMISSION_ACTION.READ, resource: parentResource };
    requiredCellList.push(parentReadCell);
  }

  const isUserCreateCell =
    cell.action === PERMISSION_ACTION.CREATE && cell.resource === PERMISSION_RESOURCE.USER;
  if (isUserCreateCell) {
    const userRoleReadCell = {
      action: PERMISSION_ACTION.READ,
      resource: PERMISSION_RESOURCE.USER_ROLE,
    };
    requiredCellList.push(userRoleReadCell);
  }

  return requiredCellList;
};
