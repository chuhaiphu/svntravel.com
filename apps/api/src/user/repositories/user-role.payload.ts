import type { PermissionCellPayload } from '#src/permission/repositories/permission.payload.js';

export interface EmbeddedUserRolePayload {
  id: string;
  isOwner: boolean;
  name: string;
}

export interface UserRolePayload extends EmbeddedUserRolePayload {
  description: string | null;
  permissionCellList: PermissionCellPayload[];
  userCount: number;
}
