import type { PermissionCellResponse } from './permission.response.js';
import type { UserStatus } from '../constants/user.constant.js';

export interface EmbeddedUserResponse {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  status: UserStatus;
}

export interface UserResponse extends EmbeddedUserResponse {
  createdAt: string;
  userRole: EmbeddedUserRoleResponse;
}

export interface EmbeddedUserRoleResponse {
  id: string;
  isOwner: boolean;
  name: string;
}

export interface UserRoleResponse extends EmbeddedUserRoleResponse {
  description: string | null;
  permissionCellList: PermissionCellResponse[];
  meta: UserRoleMeta;
}

export interface UserRoleMeta {
  userCount: number;
}
