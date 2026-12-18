import type { CreateUserRoleRequest, UpdateUserRoleRequest } from '@svntravel/contract';

import type { UserRoleTemplate } from '../user.interface.js';
import type { EmbeddedUserRolePayload, UserRolePayload } from './user-role.payload.js';

export abstract class UserRoleRepository {
  abstract findAll(): Promise<UserRolePayload[]>;

  abstract findIdentity(userRoleId: string): Promise<EmbeddedUserRolePayload | null>;

  abstract createDefaults(roleList: UserRoleTemplate[]): Promise<EmbeddedUserRolePayload[]>;

  abstract create(
    createUserRoleRequest: CreateUserRoleRequest,
    permissionIdList: string[],
  ): Promise<UserRolePayload>;

  abstract update(
    userRoleId: string,
    updateUserRoleRequest: UpdateUserRoleRequest,
    permissionIdList: string[] | undefined,
  ): Promise<UserRolePayload>;

  abstract remove(userRoleId: string): Promise<void>;
}
