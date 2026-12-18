import { generatePermissionCellKey } from './generate-permission-cell-key.js';
import {
  ACTION_LIST_EXCLUDING_MANAGE,
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  RESOURCE_LIST_EXCLUDING_ALL,
} from './permission.constant.js';

export interface PermissionCell {
  action: string;
  resource: string;
}

/**
 * @param cellList - The cells a role holds, e.g. `[{ action: 'MANAGE', resource: 'SERVICE' }]`.
 * @returns The flat `ACTION:RESOURCE` list a client gates its controls with. `MANAGE` stands for
 *   every concrete action and `ALL` for every concrete resource, so neither ever appears in it, e.g.
 *   `['CREATE:SERVICE', 'READ:SERVICE', 'UPDATE:SERVICE', 'DELETE:SERVICE']`.
 *
 * @example
 * expandPermissionCells([{ action: 'READ', resource: 'SERVICE' }]);
 * // → ['READ:SERVICE']
 *
 * expandPermissionCells([{ action: 'MANAGE', resource: 'SERVICE' }]);
 * // → ['CREATE:SERVICE', 'READ:SERVICE', 'UPDATE:SERVICE', 'DELETE:SERVICE']
 */
export const expandPermissionCells = (cellList: PermissionCell[]): string[] => {
  const grantedPermissionList: string[] = [];

  for (const resource of RESOURCE_LIST_EXCLUDING_ALL) {
    for (const action of ACTION_LIST_EXCLUDING_MANAGE) {
      const isGranted = cellList.some(
        (cell) =>
          (cell.action === action || cell.action === PERMISSION_ACTION.MANAGE) &&
          (cell.resource === resource || cell.resource === PERMISSION_RESOURCE.ALL),
      );

      if (!isGranted) continue;

      const grantedPermission = generatePermissionCellKey({ action, resource });
      grantedPermissionList.push(grantedPermission);
    }
  }

  return grantedPermissionList;
};
