import {
  generatePermissionCellKey,
  type PermissionAction,
  type PermissionResource,
} from '@svntravel/permission';

import type { Access } from '../../constants/access.constant.js';

export const isSiteActionAllowed = (
  access: Access,
  action: PermissionAction,
  resource: PermissionResource,
): boolean => {
  const cellKey = generatePermissionCellKey({ action, resource });

  return access.grantedCellKeySet.has(cellKey);
};
