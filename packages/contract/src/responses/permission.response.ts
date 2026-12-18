import type {
  PermissionActionExcludingManage,
  PermissionResourceExcludingAll,
} from '@svntravel/permission';

export interface PermissionCellResponse {
  action: string;
  resource: string;
}

export interface PermissionResponse {
  action: PermissionActionExcludingManage;
  resource: PermissionResourceExcludingAll;
  label: string;
}

export interface PermissionGroupResponse {
  label: string;
  permissionList: PermissionResponse[];
}
