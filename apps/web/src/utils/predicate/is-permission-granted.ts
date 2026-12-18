import {
  generatePermissionCellKey,
  type PermissionActionExcludingManage,
  type PermissionResourceExcludingAll,
} from '@svntravel/permission';

/**
 * @param permissionList - `permissions` from `/auth/user/me` or `/auth/operator/me`, e.g. `['READ:PAGE', 'CREATE:PAGE']`.
 * @param action - e.g. `'READ'`.
 * @param resource - e.g. `'PAGE'`.
 * @returns `true` when the list holds `ACTION:RESOURCE`.
 *
 * @example
 * isPermissionGranted(['READ:PAGE', 'CREATE:PAGE'], 'READ', 'PAGE'); // → true
 * isPermissionGranted(['READ:PAGE'], 'DELETE', 'PAGE');              // → false
 */
export function isPermissionGranted(
  permissionList: string[],
  action: PermissionActionExcludingManage,
  resource: PermissionResourceExcludingAll,
): boolean {
  const permission = generatePermissionCellKey({ action, resource });

  return permissionList.includes(permission);
}
