import {
  DEFAULT_USER_ROLE_PERMISSIONS,
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  type PermissionCell,
} from '@svntravel/permission';

export const OWNER_ROLE_CELL_LIST: PermissionCell[] = [
  { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
];

export const DEFAULT_USER_ROLE_LIST = [
  { name: 'Owner', isOwner: true, cellList: [] },
  { name: 'Admin', isOwner: false, cellList: DEFAULT_USER_ROLE_PERMISSIONS.ADMIN },
];
