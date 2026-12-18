import { expandPermissionCells, type PermissionCell } from '@svntravel/permission';

import type { Access } from '../../constants/access.constant.js';

export function generateAccess(grantedCellList: PermissionCell[]): Access {
  const grantedCellKeyList = expandPermissionCells(grantedCellList);

  return { grantedCellKeySet: new Set(grantedCellKeyList) };
}
