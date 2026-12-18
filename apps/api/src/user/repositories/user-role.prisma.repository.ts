import { Injectable } from '@nestjs/common';
import type { CreateUserRoleRequest, UpdateUserRoleRequest } from '@svntravel/contract';

import { OWNER_ROLE_CELL_LIST } from '#src/_common/constants/user-role.constant.js';
import type { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type { EmbeddedUserRolePayload, UserRolePayload } from './user-role.payload.js';
import type { UserRoleTemplate } from '../user.interface.js';
import { UserRoleRepository } from './user-role.repository.js';

const userRoleSelect = { id: true, isOwner: true, name: true } satisfies Prisma.UserRoleSelect;

const userRoleWithPermissionsSelect = {
  ...userRoleSelect,
  description: true,
  userRolePermissions: { select: { permission: { select: { resource: true, action: true } } } },
  _count: { select: { users: true } },
} satisfies Prisma.UserRoleSelect;

type UserRoleWithPermissionsRow = Prisma.UserRoleGetPayload<{
  select: typeof userRoleWithPermissionsSelect;
}>;

const toUserRolePayload = ({
  userRolePermissions,
  _count,
  ...roleRest
}: UserRoleWithPermissionsRow): UserRolePayload => ({
  ...roleRest,
  permissionCellList: roleRest.isOwner
    ? OWNER_ROLE_CELL_LIST
    : userRolePermissions.map((userRolePermission) => userRolePermission.permission),
  userCount: _count.users,
});

@Injectable()
export class PrismaUserRoleRepository extends UserRoleRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findAll(): Promise<UserRolePayload[]> {
    const rowList = await this.prismaService.client.userRole.findMany({
      select: userRoleWithPermissionsSelect,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });

    return rowList.map(toUserRolePayload);
  }

  async findIdentity(userRoleId: string): Promise<EmbeddedUserRolePayload | null> {
    return this.prismaService.client.userRole.findUnique({
      where: { id: userRoleId },
      select: userRoleSelect,
    });
  }

  async createDefaults(roleList: UserRoleTemplate[]): Promise<EmbeddedUserRolePayload[]> {
    const createdRoleList: EmbeddedUserRolePayload[] = [];

    for (const role of roleList) {
      const createdRole = await this.prismaService.client.userRole.create({
        data: {
          isOwner: role.isOwner,
          name: role.name,
          userRolePermissions: {
            create: role.permissionIdList.map((permissionId) => ({ permissionId })),
          },
        },
        select: userRoleSelect,
      });

      createdRoleList.push(createdRole);
    }

    return createdRoleList;
  }

  async create(
    createUserRoleRequest: CreateUserRoleRequest,
    permissionIdList: string[],
  ): Promise<UserRolePayload> {
    const row = await this.prismaService.client.userRole
      .create({
        data: {
          name: createUserRoleRequest.name,
          description: createUserRoleRequest.description,
          isOwner: createUserRoleRequest.isOwner,
          userRolePermissions: {
            create: permissionIdList.map((permissionId) => ({ permissionId })),
          },
        },
        select: userRoleWithPermissionsSelect,
      })
      .catch(rethrowPersistenceError);

    return toUserRolePayload(row);
  }

  async update(
    userRoleId: string,
    updateUserRoleRequest: UpdateUserRoleRequest,
    permissionIdList: string[] | undefined,
  ): Promise<UserRolePayload> {
    const row = await this.prismaService.client.userRole
      .update({
        where: { id: userRoleId },
        data: {
          name: updateUserRoleRequest.name,
          description: updateUserRoleRequest.description,
          isOwner: updateUserRoleRequest.isOwner,
          ...(permissionIdList && {
            userRolePermissions: {
              deleteMany: {},
              create: permissionIdList.map((permissionId) => ({ permissionId })),
            },
          }),
        },
        select: userRoleWithPermissionsSelect,
      })
      .catch(rethrowPersistenceError);

    return toUserRolePayload(row);
  }

  async remove(userRoleId: string): Promise<void> {
    await this.prismaService.client.userRole.delete({ where: { id: userRoleId } });
  }
}
