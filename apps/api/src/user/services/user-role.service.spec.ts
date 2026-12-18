import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  ERROR_RESOURCE,
  USER_STATUS,
  type CreateUserRoleRequest,
  type ErrorViolation,
  type UpdateUserRoleRequest,
} from '@svntravel/contract';
import {
  generatePermissionCellKey,
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  type PermissionCell,
} from '@svntravel/permission';

import { VIOLATION_LIST_LIMIT } from '#src/_common/constants/error.constant.js';
import { DEFAULT_USER_ROLE_LIST } from '#src/_common/constants/user-role.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import {
  UserRoleHasUsersException,
  UserRoleNameTakenException,
  UserSelfOwnerRevokeDeniedException,
} from '#src/_common/exceptions/user.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { PermissionService } from '#src/permission/permission.service.js';
import type { PermissionRepository } from '#src/permission/repositories/permission.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';

import { UserRoleService } from './user-role.service.js';
import type { UserRolePayload } from '../repositories/user-role.payload.js';
import type { UserRepository } from '../repositories/user.repository.js';
import type { UserRoleTemplate } from '../user.interface.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'user-owner' };
const OWNER_ROLE_ID = 'role-owner';
const OTHER_OWNER_ROLE_ID = 'role-co-owner';
const DEFAULT_ROLE_ID = 'role-admin';
const CUSTOM_ROLE_ID = 'role-editor';

const buildRolePayload = (overrides: Partial<UserRolePayload> = {}): UserRolePayload => ({
  id: CUSTOM_ROLE_ID,
  isOwner: false,
  name: 'Editor',
  description: null,
  permissionCellList: [],
  userCount: 0,
  ...overrides,
});

const buildHolderList = (count: number): ErrorViolation[] =>
  Array.from({ length: count }, (_, index) => ({
    resource: ERROR_RESOURCE.USER,
    id: `user-${index + 1}`,
    name: `user-${index + 1}@svntravel.com`,
  }));

interface ServiceFixture {
  role?: UserRolePayload;
  roleList?: UserRolePayload[];
  holderList?: ErrorViolation[];
  writeError?: Error;
  actorHoldsOwnerRole?: boolean;
  actorRoleId?: string;
}

const buildService = (fixture: ServiceFixture = {}) => {
  const {
    role = buildRolePayload(),
    roleList = [role],
    holderList = [],
    writeError,
    actorHoldsOwnerRole = true,
    actorRoleId = OWNER_ROLE_ID,
  } = fixture;

  const failOrResolve = <T>(value: T) =>
    writeError ? Promise.reject(writeError) : Promise.resolve(value);
  const findByUserRoleLimitList: number[] = [];
  const createdDefaultRoleNameList: string[] = [];
  const writtenPermissionIdListList: (string[] | undefined)[] = [];

  const service = new UserRoleService(
    {
      findAll: () => Promise.resolve(roleList),
      findIdentity: () => Promise.resolve(role),
      createDefaults: (defaultRoleList: UserRoleTemplate[]) => {
        createdDefaultRoleNameList.push(
          ...defaultRoleList.map((defaultRole) => defaultRole.name),
        );
        return Promise.resolve([]);
      },
      create: (_createUserRoleRequest: CreateUserRoleRequest, permissionIdList: string[]) => {
        writtenPermissionIdListList.push(permissionIdList);
        return failOrResolve(role);
      },
      update: (
        _userRoleId: string,
        _updateUserRoleRequest: UpdateUserRoleRequest,
        permissionIdList: string[] | undefined,
      ) => {
        writtenPermissionIdListList.push(permissionIdList);
        return failOrResolve(role);
      },
      remove: () => Promise.resolve(),
    },
    {
      countByUserRole: () => Promise.resolve(holderList.length),
      findByUserRole: (_userRoleId: string, limit: number) => {
        findByUserRoleLimitList.push(limit);
        return Promise.resolve(holderList.slice(0, limit));
      },
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.USER_ROLE },
        ]),
      hasOwnerRole: () => Promise.resolve(actorHoldsOwnerRole),
      findState: (userId: string) =>
        Promise.resolve({
          id: userId,
          email: `${userId}@svntravel.com`,
          status: USER_STATUS.ACTIVE,
          userRole: { id: actorRoleId, isOwner: true, name: 'Owner' },
        }),
    } as unknown as UserRepository,
    {
      findIdList: (cellList: PermissionCell[]) =>
        Promise.resolve(cellList.map(generatePermissionCellKey)),
    } as unknown as PermissionRepository,
    { assertCellListGrantable: () => Promise.resolve() } as unknown as PermissionService,
  );

  return Object.assign(service, {
    findByUserRoleLimitList,
    createdDefaultRoleNameList,
    writtenPermissionIdListList,
  });
};

const validCreateRequest = {
  name: 'Editor',
  isOwner: false,
  permissionCellList: [{ action: PERMISSION_ACTION.READ, resource: PERMISSION_RESOURCE.TOPIC }],
};

describe('UserRoleService — an owner role is a role with the Owner flag', () => {
  const ownerRole = buildRolePayload({ id: OWNER_ROLE_ID, isOwner: true, name: 'Owner' });
  const otherOwnerRole = buildRolePayload({
    id: OTHER_OWNER_ROLE_ID,
    isOwner: true,
    name: 'Co-owner',
  });
  const superAdminActor: Actor = {
    kind: ACTOR_KIND.OPERATOR,
    operatorId: 'operator-super-admin',
    isSuperAdmin: true,
  };

  it('lets its holder rename it', async () => {
    const service = buildService({ role: ownerRole });

    await expect(
      service.update(OWNER_ROLE_ID, ACTOR, { name: 'Chủ doanh nghiệp' }),
    ).resolves.toBeDefined();
  });

  it('stores no permission for a new owner role, whatever cells the request carries', async () => {
    const service = buildService();

    await service.create(ACTOR, { ...validCreateRequest, isOwner: true });

    expect(service.writtenPermissionIdListList).toEqual([[]]);
  });

  it('clears the permissions of a plain role turned into an owner role', async () => {
    const service = buildService();

    await service.update(CUSTOM_ROLE_ID, ACTOR, { isOwner: true });

    expect(service.writtenPermissionIdListList).toEqual([[]]);
  });

  it('stores the cells sent with an owner role turned into a plain one', async () => {
    const service = buildService({ role: otherOwnerRole });

    await service.update(OTHER_OWNER_ROLE_ID, ACTOR, {
      isOwner: false,
      permissionCellList: validCreateRequest.permissionCellList,
    });

    expect(service.writtenPermissionIdListList).toEqual([['READ:TOPIC']]);
  });

  it('refuses a holder turning Owner off on their own role, and writes nothing', async () => {
    const service = buildService({ role: ownerRole, actorRoleId: OWNER_ROLE_ID });

    await expect(
      service.update(OWNER_ROLE_ID, ACTOR, { isOwner: false, permissionCellList: [] }),
    ).rejects.toBeInstanceOf(UserSelfOwnerRevokeDeniedException);
    expect(service.writtenPermissionIdListList).toEqual([]);
  });

  it('lets the Super Admin turn Owner off on any role', async () => {
    const service = buildService({ role: ownerRole, actorHoldsOwnerRole: false });

    await expect(
      service.update(OWNER_ROLE_ID, superAdminActor, {
        isOwner: false,
        permissionCellList: [],
      }),
    ).resolves.toBeDefined();
  });

  it('is deletable once nobody holds it', async () => {
    const service = buildService({ role: ownerRole, holderList: [] });

    await expect(service.remove(OWNER_ROLE_ID, ACTOR)).resolves.toBeUndefined();
  });

  it('refuses to be deleted while people hold it, naming them', async () => {
    const holderList = buildHolderList(1);
    const service = buildService({ role: ownerRole, holderList });

    const error = await service.remove(OWNER_ROLE_ID, ACTOR).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UserRoleHasUsersException);
  });

  it('is listed with the other roles', async () => {
    const service = buildService({ role: ownerRole });

    const roleList = await service.findAll(ACTOR);

    expect(roleList).toHaveLength(1);
    expect(roleList[0].isOwner).toBe(true);
  });
});

describe('UserRoleService — only the Super Admin or an owner role holder writes a role', () => {
  const superAdminActor: Actor = {
    kind: ACTOR_KIND.OPERATOR,
    operatorId: 'operator-super-admin',
    isSuperAdmin: true,
  };
  const otherOperatorActor: Actor = {
    kind: ACTOR_KIND.OPERATOR,
    operatorId: 'operator-staff',
    isSuperAdmin: false,
  };

  it('refuses a create from anyone else, whatever cells they hold', async () => {
    const service = buildService({ actorHoldsOwnerRole: false });

    await expect(service.create(ACTOR, validCreateRequest)).rejects.toBeInstanceOf(
      AccessDeniedException,
    );
  });

  it('refuses an update from anyone else, so nobody edits the role they hold', async () => {
    const service = buildService({ actorHoldsOwnerRole: false });

    await expect(
      service.update(CUSTOM_ROLE_ID, ACTOR, { name: 'Senior Editor' }),
    ).rejects.toBeInstanceOf(AccessDeniedException);
  });

  it('refuses a delete from anyone else', async () => {
    const service = buildService({ actorHoldsOwnerRole: false });

    await expect(service.remove(CUSTOM_ROLE_ID, ACTOR)).rejects.toBeInstanceOf(
      AccessDeniedException,
    );
  });

  it('still lists the roles for anyone holding the read cell', async () => {
    const service = buildService({ actorHoldsOwnerRole: false });

    await expect(service.findAll(ACTOR)).resolves.toHaveLength(1);
  });

  it('lets the Super Admin list and write roles', async () => {
    const service = buildService({ actorHoldsOwnerRole: false });

    await expect(service.findAll(superAdminActor)).resolves.toHaveLength(1);
    await expect(service.create(superAdminActor, validCreateRequest)).resolves.toBeDefined();
  });

  it('refuses an operator who is not the Super Admin', async () => {
    const service = buildService();

    await expect(service.findAll(otherOperatorActor)).rejects.toBeInstanceOf(
      AccessDeniedException,
    );
    await expect(service.create(otherOperatorActor, validCreateRequest)).rejects.toBeInstanceOf(
      AccessDeniedException,
    );
  });
});

describe('UserRoleService — every other role is editable', () => {
  const defaultRole = buildRolePayload({ id: DEFAULT_ROLE_ID, name: 'Admin' });

  it('lets a default role be renamed', async () => {
    const service = buildService({ role: defaultRole });

    await expect(
      service.update(DEFAULT_ROLE_ID, ACTOR, { name: 'Content Admin' }),
    ).resolves.toBeDefined();
  });

  it('lets a default role be deleted', async () => {
    const service = buildService({ role: defaultRole });

    await expect(service.remove(DEFAULT_ROLE_ID, ACTOR)).resolves.toBeUndefined();
  });

  it('lets an authored role be edited', async () => {
    const service = buildService();

    await expect(
      service.update(CUSTOM_ROLE_ID, ACTOR, { name: 'Senior Editor' }),
    ).resolves.toBeDefined();
  });

  it('is deletable while nobody holds it, and never asks who does', async () => {
    const service = buildService({ holderList: [] });

    await expect(service.remove(CUSTOM_ROLE_ID, ACTOR)).resolves.toBeUndefined();
    expect(service.findByUserRoleLimitList).toEqual([]);
  });

  it('refuses to be deleted while people hold it, naming them', async () => {
    const holderList = buildHolderList(3);
    const service = buildService({ holderList });

    const error = await service.remove(CUSTOM_ROLE_ID, ACTOR).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UserRoleHasUsersException);
    expect((error as UserRoleHasUsersException).getResponse()).toMatchObject({
      error: 'USER_ROLE_HAS_USERS',
      errorDetail: { violationList: holderList, violationTotal: 3 },
    });
  });

  it('caps the names at VIOLATION_LIST_LIMIT while the total counts every holder', async () => {
    const holderList = buildHolderList(VIOLATION_LIST_LIMIT + 2);
    const service = buildService({ holderList });

    const error = await service.remove(CUSTOM_ROLE_ID, ACTOR).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UserRoleHasUsersException);
    expect((error as UserRoleHasUsersException).getResponse()).toMatchObject({
      errorDetail: {
        violationList: holderList.slice(0, VIOLATION_LIST_LIMIT),
        violationTotal: VIOLATION_LIST_LIMIT + 2,
      },
    });
    expect(service.findByUserRoleLimitList).toEqual([VIOLATION_LIST_LIMIT]);
  });

  it('carries its headcount in meta', async () => {
    const service = buildService({ role: buildRolePayload({ userCount: 4 }) });

    const roleList = await service.findAll(ACTOR);

    expect(roleList[0].meta.userCount).toBe(4);
  });
});

describe('UserRoleService — a name is unique', () => {
  it('answers USER_ROLE_NAME_TAKEN on create', async () => {
    const service = buildService({ writeError: new UniqueConstraintViolationError() });

    await expect(service.create(ACTOR, validCreateRequest)).rejects.toBeInstanceOf(
      UserRoleNameTakenException,
    );
  });

  it('answers USER_ROLE_NAME_TAKEN on update', async () => {
    const service = buildService({ writeError: new UniqueConstraintViolationError() });

    await expect(
      service.update(CUSTOM_ROLE_ID, ACTOR, { name: 'Admin' }),
    ).rejects.toBeInstanceOf(UserRoleNameTakenException);
  });

  it('lets any other write failure through untouched', async () => {
    const service = buildService({ writeError: new Error('connection reset') });

    await expect(service.create(ACTOR, validCreateRequest)).rejects.toThrow('connection reset');
  });
});

describe('UserRoleService.createMissingDefaultRoles', () => {
  it('creates the default roles on an empty database', async () => {
    const service = buildService({ roleList: [] });

    await service.createMissingDefaultRoles();

    expect(service.createdDefaultRoleNameList).toEqual(
      DEFAULT_USER_ROLE_LIST.map((defaultRole) => defaultRole.name),
    );
  });

  it('writes nothing once any role exists, even with no owner role among them', async () => {
    const service = buildService({ roleList: [buildRolePayload()] });

    await service.createMissingDefaultRoles();

    expect(service.createdDefaultRoleNameList).toEqual([]);
  });
});
