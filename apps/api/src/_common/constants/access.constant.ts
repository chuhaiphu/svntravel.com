import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  expandPermissionCells,
} from '@svntravel/permission';

export interface Access {
  grantedCellKeySet: Set<string>;
}

const SUPER_ADMIN_CELL_KEY_LIST = expandPermissionCells([
  { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
]);

export const SUPER_ADMIN_ACCESS: Access = {
  grantedCellKeySet: new Set(SUPER_ADMIN_CELL_KEY_LIST),
};
export const NO_ACCESS: Access = { grantedCellKeySet: new Set() };
