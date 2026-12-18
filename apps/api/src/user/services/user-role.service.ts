import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  type CreateUserRoleRequest,
  type UpdateUserRoleRequest,
  type UserRoleResponse,
} from '@svntravel/contract';
import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  type PermissionCell,
} from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { VIOLATION_LIST_LIMIT } from '#src/_common/constants/error.constant.js';
import { DEFAULT_USER_ROLE_LIST } from '#src/_common/constants/user-role.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import {
  UserRoleHasUsersException,
  UserRoleNameTakenException,
  UserRoleNotFoundException,
  UserSelfOwnerRevokeDeniedException,
} from '#src/_common/exceptions/user.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { PermissionService } from '#src/permission/permission.service.js';
import { PermissionRepository } from '#src/permission/repositories/permission.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';

import { UserRoleRepository } from '../repositories/user-role.repository.js';
import { UserRepository } from '../repositories/user.repository.js';
import type { UserRoleTemplate } from '../user.interface.js';
import { toUserRoleResponse } from '../user.mapper.js';

@Injectable()
export class UserRoleService {
  constructor(
    private readonly userRoleRepository: UserRoleRepository,
    private readonly userRepository: UserRepository,
    private readonly permissionRepository: PermissionRepository,
    private readonly permissionService: PermissionService,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  private async isOwnerRuleMet(actor: Actor): Promise<boolean> {
    if (actor.kind === ACTOR_KIND.OPERATOR) return actor.isSuperAdmin;

    return this.userRepository.hasOwnerRole(actor.userId);
  }

  async findAll(actor: Actor): Promise<UserRoleResponse[]> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.USER_ROLE,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const roleList = await this.userRoleRepository.findAll();

    return roleList.map(toUserRoleResponse);
  }

  async create(
    actor: Actor,
    createUserRoleRequest: CreateUserRoleRequest,
  ): Promise<UserRoleResponse> {
    const isOwnerRuleMet = await this.isOwnerRuleMet(actor);
    if (!isOwnerRuleMet) throw new AccessDeniedException();

    const permissionIdList = await this.findPermissionIdList(
      createUserRoleRequest.isOwner,
      createUserRoleRequest.permissionCellList,
    );

    try {
      const userRole = await this.userRoleRepository.create(
        createUserRoleRequest,
        permissionIdList,
      );
      return toUserRoleResponse(userRole);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError)
        throw new UserRoleNameTakenException();
      throw error;
    }
  }

  async update(
    userRoleId: string,
    actor: Actor,
    updateUserRoleRequest: UpdateUserRoleRequest,
  ): Promise<UserRoleResponse> {
    const existingRole = await this.authorizeUserRoleWrite(userRoleId, actor);
    const nextIsOwner = updateUserRoleRequest.isOwner ?? existingRole.isOwner;
    const isOwnerTurnedOff = existingRole.isOwner && !nextIsOwner;
    if (isOwnerTurnedOff) await this.assertActorKeepsOwner(userRoleId, actor);

    const { permissionCellList } = updateUserRoleRequest;
    const isPermissionListReplaced = nextIsOwner || permissionCellList !== undefined;
    const permissionIdList = isPermissionListReplaced
      ? await this.findPermissionIdList(nextIsOwner, permissionCellList ?? [])
      : undefined;

    try {
      const userRole = await this.userRoleRepository.update(
        userRoleId,
        updateUserRoleRequest,
        permissionIdList,
      );
      return toUserRoleResponse(userRole);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError)
        throw new UserRoleNameTakenException();
      throw error;
    }
  }

  async remove(userRoleId: string, actor: Actor): Promise<void> {
    await this.authorizeUserRoleWrite(userRoleId, actor);
    await this.assertRoleUnused(userRoleId);

    await this.userRoleRepository.remove(userRoleId);
  }

  async createMissingDefaultRoles(): Promise<void> {
    const roleList = await this.userRoleRepository.findAll();
    if (roleList.length > 0) return;

    const defaultRoleList: UserRoleTemplate[] = [];
    for (const defaultRole of DEFAULT_USER_ROLE_LIST) {
      const permissionIdList = await this.permissionRepository.findIdList(defaultRole.cellList);
      defaultRoleList.push({
        name: defaultRole.name,
        isOwner: defaultRole.isOwner,
        permissionIdList,
      });
    }

    await this.userRoleRepository.createDefaults(defaultRoleList);
  }

  private async authorizeUserRoleWrite(userRoleId: string, actor: Actor) {
    const userRole = await this.userRoleRepository.findIdentity(userRoleId);
    if (!userRole) throw new UserRoleNotFoundException();

    const isOwnerRuleMet = await this.isOwnerRuleMet(actor);
    if (!isOwnerRuleMet) throw new AccessDeniedException();

    return userRole;
  }

  private async findPermissionIdList(
    isOwner: boolean,
    permissionCellList: PermissionCell[],
  ): Promise<string[]> {
    if (isOwner) return [];

    await this.permissionService.assertCellListGrantable(permissionCellList);
    return this.permissionRepository.findIdList(permissionCellList);
  }

  private async assertActorKeepsOwner(userRoleId: string, actor: Actor): Promise<void> {
    if (actor.kind !== ACTOR_KIND.USER) return;

    const actorState = await this.userRepository.findState(actor.userId);
    if (actorState?.userRole.id === userRoleId) throw new UserSelfOwnerRevokeDeniedException();
  }

  private async assertRoleUnused(userRoleId: string): Promise<void> {
    const violationTotal = await this.userRepository.countByUserRole(userRoleId);
    if (violationTotal > 0) {
      const violationList = await this.userRepository.findByUserRole(
        userRoleId,
        VIOLATION_LIST_LIMIT,
      );
      throw new UserRoleHasUsersException({ violationList, violationTotal });
    }
  }
}
