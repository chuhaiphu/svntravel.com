import { Injectable } from '@nestjs/common';
import {
  AUTH_PROVIDER,
  ERROR_RESOURCE,
  USER_STATUS,
  type CreateUserRequest,
  type ErrorViolation,
  type UserStatus,
} from '@svntravel/contract';
import type { PermissionCell } from '@svntravel/permission';

import { OWNER_ROLE_CELL_LIST } from '#src/_common/constants/user-role.constant.js';
import { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';
import { rethrowPersistenceError } from '#src/persistence/rethrow-persistence-error.prisma.js';

import type { UserListParam, UserProfileRecordInput } from '../user.interface.js';
import type {
  CurrentUserPayload,
  EmbeddedUserPayload,
  ResetTargetPayload,
  UserPayload,
  UserStatePayload,
} from './user.payload.js';
import { UserRepository } from './user.repository.js';

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_SORT_ORDER = 'desc';

const embeddedUserSelect = {
  id: true,
  email: true,
  fullName: true,
  avatarKey: true,
  status: true,
} satisfies Prisma.UserSelect;

const userSelect = {
  ...embeddedUserSelect,
  createdAt: true,
  userRole: { select: { id: true, isOwner: true, name: true } },
} satisfies Prisma.UserSelect;

type UserRow = Prisma.UserGetPayload<{ select: typeof userSelect }>;

const toUserPayload = (user: UserRow): UserPayload => ({
  ...user,
  status: user.status as UserStatus,
  createdAt: user.createdAt.toISOString(),
});

const buildWhereClause = ({ filter }: UserListParam): Prisma.UserWhereInput => ({
  OR: filter.search
    ? [
        { fullName: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
        { email: { contains: filter.search, mode: Prisma.QueryMode.insensitive } },
      ]
    : undefined,
  userRoleId: filter.userRoleId,
  status: filter.status,
});

@Injectable()
export class PrismaUserRepository extends UserRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async isActive(userId: string): Promise<boolean> {
    const activeCount = await this.prismaService.client.user.count({
      where: { id: userId, status: USER_STATUS.ACTIVE },
    });

    return activeCount > 0;
  }

  async findStatus(userId: string): Promise<{ status: UserStatus } | null> {
    return this.prismaService.client.user.findUnique({
      where: { id: userId },
      select: { status: true },
    }) as Promise<{ status: UserStatus } | null>;
  }

  async findSignInUserByEmail(email: string): Promise<EmbeddedUserPayload | null> {
    return this.prismaService.client.user.findUnique({
      where: { email },
      select: embeddedUserSelect,
    }) as Promise<EmbeddedUserPayload | null>;
  }

  async findCurrentUser(userId: string): Promise<CurrentUserPayload | null> {
    const user = await this.prismaService.client.user.findUnique({
      where: { id: userId },
      select: {
        ...userSelect,
        userAuths: { where: { isActive: true }, select: { provider: true } },
      },
    });

    if (!user) return null;

    const { userAuths, ...currentUser } = user;
    return {
      ...currentUser,
      auths: userAuths,
      createdAt: currentUser.createdAt.toISOString(),
    } as CurrentUserPayload;
  }

  async findResetTarget(email: string): Promise<ResetTargetPayload | null> {
    const user = await this.prismaService.client.user.findUnique({
      where: { email },
      select: {
        id: true,
        userAuths: {
          where: { provider: AUTH_PROVIDER.LOCAL, isActive: true },
          select: { passwordHash: true },
        },
      },
    });

    if (!user) return null;

    return { id: user.id, hasLocalAuth: Boolean(user.userAuths[0]?.passwordHash) };
  }

  async findEmail(userId: string): Promise<string | null> {
    const user = await this.prismaService.client.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    return user?.email ?? null;
  }

  async isEmailTaken(email: string): Promise<boolean> {
    const user = await this.prismaService.client.user.findUnique({
      where: { email },
      select: { id: true },
    });

    return user !== null;
  }

  async updateEmail(userId: string, email: string): Promise<void> {
    await this.prismaService.client.user
      .update({ where: { id: userId }, data: { email } })
      .catch(rethrowPersistenceError);
  }

  async count(userListParam: UserListParam): Promise<number> {
    return this.prismaService.client.user.count({
      where: buildWhereClause(userListParam),
    });
  }

  async findAll(
    userListParam: UserListParam,
    page: number,
    limit: number,
  ): Promise<UserPayload[]> {
    const { sortBy, sortOrder } = userListParam.filter;
    const sort = sortOrder ?? DEFAULT_SORT_ORDER;

    const userList = await this.prismaService.client.user.findMany({
      where: buildWhereClause(userListParam),
      select: userSelect,
      orderBy: [
        sortBy === 'fullName'
          ? { fullName: { sort, nulls: Prisma.NullsOrder.last } }
          : { [sortBy ?? DEFAULT_SORT_BY]: sort },
        { id: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    return userList.map(toUserPayload);
  }

  async findDetail(userId: string): Promise<UserPayload | null> {
    const user = await this.prismaService.client.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });

    return user ? toUserPayload(user) : null;
  }

  async findState(userId: string): Promise<UserStatePayload | null> {
    return this.prismaService.client.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        status: true,
        userRole: { select: { id: true, isOwner: true, name: true } },
      },
    }) as Promise<UserStatePayload | null>;
  }

  async create(createUserRequest: CreateUserRequest): Promise<{ id: string }> {
    return this.prismaService.client.user
      .create({
        data: {
          email: createUserRequest.email,
          fullName: createUserRequest.fullName,
          userRoleId: createUserRequest.userRoleId,
        },
        select: { id: true },
      })
      .catch(rethrowPersistenceError);
  }

  async updateProfile(
    userId: string,
    userProfileRecordInput: UserProfileRecordInput,
  ): Promise<void> {
    await this.prismaService.client.user.update({
      where: { id: userId },
      data: userProfileRecordInput,
    });
  }

  async updateRole(userId: string, userRoleId: string): Promise<void> {
    await this.prismaService.client.user.update({
      where: { id: userId },
      data: { userRoleId },
    });
  }

  async remove(userId: string): Promise<void> {
    await this.prismaService.client.user.delete({ where: { id: userId } });
  }

  async countByUserRole(userRoleId: string): Promise<number> {
    return this.prismaService.client.user.count({ where: { userRoleId } });
  }

  async findByUserRole(userRoleId: string, limit: number): Promise<ErrorViolation[]> {
    const userList = await this.prismaService.client.user.findMany({
      where: { userRoleId },
      orderBy: [{ email: 'asc' }, { id: 'asc' }],
      take: limit,
      select: { id: true, email: true },
    });

    return userList.map((user) => ({
      resource: ERROR_RESOURCE.USER,
      id: user.id,
      name: user.email,
    }));
  }

  async countByMediaKey(mediaKey: string): Promise<number> {
    return this.prismaService.client.user.count({ where: { avatarKey: mediaKey } });
  }

  async findByMediaKey(mediaKey: string, limit: number): Promise<ErrorViolation[]> {
    const userList = await this.prismaService.client.user.findMany({
      where: { avatarKey: mediaKey },
      orderBy: [{ email: 'asc' }, { id: 'asc' }],
      take: limit,
      select: { id: true, email: true },
    });

    return userList.map((user) => ({
      resource: ERROR_RESOURCE.USER,
      id: user.id,
      name: user.email,
    }));
  }

  async updateStatus(userId: string, status: UserStatus): Promise<void> {
    await this.prismaService.client.user.update({ where: { id: userId }, data: { status } });
  }

  async hasOwnerRole(actorId: string): Promise<boolean> {
    const ownerCount = await this.prismaService.client.user.count({
      where: { id: actorId, status: USER_STATUS.ACTIVE, userRole: { isOwner: true } },
    });

    return ownerCount > 0;
  }

  async findGrantedPermissionCells(actorId: string): Promise<PermissionCell[]> {
    const user = await this.prismaService.client.user.findUnique({
      where: { id: actorId, status: USER_STATUS.ACTIVE },
      select: {
        userRole: {
          select: {
            isOwner: true,
            userRolePermissions: {
              select: { permission: { select: { action: true, resource: true } } },
            },
          },
        },
      },
    });
    if (!user) return [];
    if (user.userRole.isOwner) return OWNER_ROLE_CELL_LIST;

    return user.userRole.userRolePermissions.map(
      (userRolePermission) => userRolePermission.permission,
    );
  }
}
