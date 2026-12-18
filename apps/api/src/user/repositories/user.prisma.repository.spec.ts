import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { USER_STATUS } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { Prisma } from '#src/persistence/prisma/generated/client.js';
import type { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import { PrismaUserRepository } from './user.prisma.repository.js';

interface QueryArgs {
  where: Record<string, unknown>;
  orderBy?: Record<string, unknown>[];
  skip?: number;
  take?: number;
}

function buildTableMock() {
  return {
    user: {
      count: jest.fn<(args: QueryArgs) => Promise<number>>().mockResolvedValue(0),
      findMany: jest.fn<(args: QueryArgs) => Promise<unknown[]>>().mockResolvedValue([]),
      findUnique: jest.fn<(args: QueryArgs) => Promise<unknown>>().mockResolvedValue(null),
    },
  };
}

type TableMock = ReturnType<typeof buildTableMock>;

const readArgs = (mockFn: { mock: { calls: [QueryArgs][] } }) => mockFn.mock.calls[0][0];

describe('PrismaUserRepository — the shape of the list query', () => {
  let tableMock: TableMock;
  let userRepository: PrismaUserRepository;

  beforeEach(() => {
    tableMock = buildTableMock();
    userRepository = new PrismaUserRepository({
      client: tableMock,
    } as unknown as PrismaService);
  });

  it('asks for nothing in particular when no filter is given', async () => {
    await userRepository.findAll({ filter: {} }, 1, 10);

    expect(readArgs(tableMock.user.findMany).where).toEqual({});
  });

  it('turns every filter field into one where clause', async () => {
    await userRepository.findAll(
      {
        filter: { search: 'lan', userRoleId: 'role-1', status: USER_STATUS.DISABLED },
      },
      1,
      10,
    );

    expect(readArgs(tableMock.user.findMany).where).toEqual({
      OR: [
        { fullName: { contains: 'lan', mode: Prisma.QueryMode.insensitive } },
        { email: { contains: 'lan', mode: Prisma.QueryMode.insensitive } },
      ],
      userRoleId: 'role-1',
      status: USER_STATUS.DISABLED,
    });
  });

  it('ends every ordering with a tiebreaker on id', async () => {
    await userRepository.findAll({ filter: { sortBy: 'email', sortOrder: 'asc' } }, 1, 10);

    expect(readArgs(tableMock.user.findMany).orderBy).toEqual([
      { email: 'asc' },
      { id: 'asc' },
    ]);
  });

  it.each(['asc', 'desc'] as const)(
    'puts the accounts with no full name last when sorting by full name %s',
    async (sortOrder) => {
      await userRepository.findAll({ filter: { sortBy: 'fullName', sortOrder } }, 1, 10);

      expect(readArgs(tableMock.user.findMany).orderBy).toEqual([
        { fullName: { sort: sortOrder, nulls: 'last' } },
        { id: 'asc' },
      ]);
    },
  );

  it('falls back to newest first when the caller names no ordering', async () => {
    await userRepository.findAll({ filter: {} }, 1, 10);

    expect(readArgs(tableMock.user.findMany).orderBy).toEqual([
      { createdAt: 'desc' },
      { id: 'asc' },
    ]);
  });

  it('turns page and limit into skip and take', async () => {
    await userRepository.findAll({ filter: {} }, 3, 20);

    const args = readArgs(tableMock.user.findMany);
    expect(args.skip).toBe(40);
    expect(args.take).toBe(20);
  });

  it('counts with the same where clause it lists with', async () => {
    const userListParam = { filter: { search: 'lan' } };
    await userRepository.findAll(userListParam, 1, 10);
    await userRepository.count(userListParam);

    expect(readArgs(tableMock.user.count).where).toEqual(
      readArgs(tableMock.user.findMany).where,
    );
  });
});

describe('PrismaUserRepository — the role question', () => {
  const actorId = 'lan';

  let tableMock: TableMock;
  let userRepository: PrismaUserRepository;

  beforeEach(() => {
    tableMock = buildTableMock();
    userRepository = new PrismaUserRepository({
      client: tableMock,
    } as unknown as PrismaService);
  });

  it('reads the cells only while the account is active', async () => {
    await userRepository.findGrantedPermissionCells(actorId);

    expect(readArgs(tableMock.user.findUnique).where).toEqual({
      id: actorId,
      status: USER_STATUS.ACTIVE,
    });
  });

  it('answers with no cells for a caller who no longer exists', async () => {
    await expect(userRepository.findGrantedPermissionCells(actorId)).resolves.toEqual([]);
  });

  it('answers MANAGE ALL for an owner role, whatever cells its table rows hold', async () => {
    tableMock.user.findUnique.mockResolvedValue({
      userRole: {
        isOwner: true,
        userRolePermissions: [
          {
            permission: { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC },
          },
        ],
      },
    });

    await expect(userRepository.findGrantedPermissionCells(actorId)).resolves.toEqual([
      { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
    ]);
  });

  it('answers the cells a plain role holds', async () => {
    tableMock.user.findUnique.mockResolvedValue({
      userRole: {
        isOwner: false,
        userRolePermissions: [
          {
            permission: { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC },
          },
        ],
      },
    });

    await expect(userRepository.findGrantedPermissionCells(actorId)).resolves.toEqual([
      { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC },
    ]);
  });

  it('recognises an owner role by its isOwner column', async () => {
    await userRepository.hasOwnerRole(actorId);

    expect(readArgs(tableMock.user.count).where).toEqual({
      id: actorId,
      status: USER_STATUS.ACTIVE,
      userRole: { isOwner: true },
    });
  });

  it('answers whether the database counts the caller as an owner', async () => {
    await expect(userRepository.hasOwnerRole(actorId)).resolves.toBe(false);

    tableMock.user.count.mockResolvedValue(1);

    await expect(userRepository.hasOwnerRole(actorId)).resolves.toBe(true);
  });
});
