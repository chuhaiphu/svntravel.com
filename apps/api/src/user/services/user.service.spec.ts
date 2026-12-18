import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND, USER_STATUS, type UserStatus } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { hashSync } from 'bcrypt';

import { VERIFICATION_KIND } from '#src/_common/constants/verification.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { CurrentPasswordInvalidException } from '#src/_common/exceptions/auth.exception.js';
import {
  UserEmailTakenException,
  UserSelfDeleteDeniedException,
  UserSelfDisableDeniedException,
  UserSelfEmailChangeDeniedException,
  UserSelfPasswordResetDeniedException,
  UserSelfRoleChangeDeniedException,
} from '#src/_common/exceptions/user.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { OperatorCredentialRepository } from '#src/auth/repositories/operator-credential.repository.js';
import type { UserCredentialRepository } from '#src/auth/repositories/user-credential.repository.js';
import type { UserSessionRepository } from '#src/auth/repositories/user-session.repository.js';
import type { UserVerificationRepository } from '#src/auth/repositories/user-verification.repository.js';
import type { NotifierService } from '#src/notifier/notifier.service.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';

import { UserService } from './user.service.js';
import type { UserRoleRepository } from '../repositories/user-role.repository.js';
import type { UserStatePayload } from '../repositories/user.payload.js';
import type { UserRepository } from '../repositories/user.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const TARGET = 'target-uuid';
const TARGET_ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: TARGET };
const SUPER_ADMIN_ACTOR: Actor = {
  kind: ACTOR_KIND.OPERATOR,
  operatorId: 'operator-uuid',
  isSuperAdmin: true,
};
const OWNER_ROLE = 'owner-role-uuid';
const PLAIN_ROLE = 'admin-role-uuid';
const CURRENT_EMAIL = 'target@svntravel.com';
const NEXT_EMAIL = 'target.new@svntravel.com';
const ACTOR_PASSWORD = 'actor-password';
const ACTOR_PASSWORD_HASH = hashSync(ACTOR_PASSWORD, 4);

interface ServiceInput {
  actorHoldsOwnerRole: boolean;
  targetRoleId: string;
  targetStatus?: UserStatus;
  targetHasLocalCredential?: boolean;
  canWriteUser?: boolean;
  writeError?: Error;
}

const toRoleIdentity = (roleId: string) => ({
  id: roleId,
  isOwner: roleId === OWNER_ROLE,
  name: 'whatever',
});

function createService({
  actorHoldsOwnerRole,
  targetRoleId,
  targetStatus = USER_STATUS.ACTIVE,
  targetHasLocalCredential = true,
  canWriteUser = true,
  writeError,
}: ServiceInput) {
  const targetState: UserStatePayload = {
    id: TARGET,
    email: CURRENT_EMAIL,
    userRole: toRoleIdentity(targetRoleId),
    status: targetStatus,
  };

  const statusWriteList: string[] = [];
  const updatedEmailList: string[] = [];
  const consumedKindList: string[] = [];
  const removedUserIdList: string[] = [];
  const passwordWriteList: string[] = [];
  const createdCredentialList: string[] = [];
  const operatorCredentialLookupList: string[] = [];
  const noticeList: { kind: string; email: string; newEmail?: string }[] = [];

  const userRoleRepository = {
    findIdentity: (userRoleId: string) => Promise.resolve(toRoleIdentity(userRoleId)),
  } as unknown as UserRoleRepository;

  const userRepository = {
    findState: () => Promise.resolve(targetState),
    findDetail: () =>
      Promise.resolve({
        id: TARGET,
        email: targetState.email,
        status: targetState.status,
        createdAt: '2026-01-01T00:00:00.000Z',
        userRole: targetState.userRole,
      }),
    findGrantedPermissionCells: () =>
      Promise.resolve(
        canWriteUser
          ? [{ action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.USER }]
          : [],
      ),
    hasOwnerRole: () => Promise.resolve(actorHoldsOwnerRole),
    updateProfile: () => Promise.resolve(),
    updateRole: () => Promise.resolve(),
    updateStatus: (_userId: string, status: string) => {
      statusWriteList.push(status);
      return Promise.resolve();
    },
    updateEmail: (_userId: string, email: string) => {
      if (writeError) return Promise.reject(writeError);
      updatedEmailList.push(email);
      return Promise.resolve();
    },
    remove: (userId: string) => {
      removedUserIdList.push(userId);
      return Promise.resolve();
    },
  } as unknown as UserRepository;

  const userCredentialRepository = {
    findLocalPasswordHash: (userId: string) =>
      Promise.resolve(
        userId === TARGET && !targetHasLocalCredential
          ? null
          : { passwordHash: ACTOR_PASSWORD_HASH },
      ),
    updateLocalPasswordHash: (userId: string) => {
      passwordWriteList.push(userId);
      return Promise.resolve();
    },
    createLocalCredential: (userId: string) => {
      createdCredentialList.push(userId);
      return Promise.resolve();
    },
  } as unknown as UserCredentialRepository;

  const operatorCredentialRepository = {
    findLocalPasswordHash: (operatorId: string) => {
      operatorCredentialLookupList.push(operatorId);
      return Promise.resolve({ passwordHash: ACTOR_PASSWORD_HASH });
    },
  } as unknown as OperatorCredentialRepository;

  const userSessionRepository = {
    revokeAllByUser: () => Promise.resolve(),
  } as unknown as UserSessionRepository;

  const userVerificationRepository = {
    consumeLiveByUser: (_userId: string, kind: string) => {
      consumedKindList.push(kind);
      return Promise.resolve();
    },
  } as unknown as UserVerificationRepository;

  const transactionService = { run: <T>(work: () => Promise<T>) => work() };

  const notifierService = {
    sendPasswordResetByAdmin: (email: string) => {
      noticeList.push({ kind: 'PASSWORD_RESET_BY_ADMIN', email });
    },
    sendEmailChangeByAdmin: (email: string, newEmail: string) => {
      noticeList.push({ kind: 'EMAIL_CHANGE_BY_ADMIN', email, newEmail });
    },
  } as unknown as NotifierService;

  const userService = new UserService(
    userRepository,
    userRoleRepository,
    userCredentialRepository,
    userSessionRepository,
    userVerificationRepository,
    {} as never,
    operatorCredentialRepository,
    {} as never,
    transactionService,
    notifierService,
    {
      signInLink: { url: { protocol: 'http', host: 'cms.localhost:3000', path: '/login' } },
    } as never,
  );

  return {
    userService,
    statusWriteList,
    updatedEmailList,
    consumedKindList,
    removedUserIdList,
    passwordWriteList,
    createdCredentialList,
    operatorCredentialLookupList,
    noticeList,
  };
}

const resetUserPasswordRequest = {
  newPassword: 'new-password',
  currentPassword: ACTOR_PASSWORD,
};

describe('only the Super Admin or an owner role holder touches an owner role', () => {
  it('reads an owner-role holder for any caller with READ USER', async () => {
    const { userService } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: OWNER_ROLE,
    });

    await expect(userService.findOne(TARGET, ACTOR)).resolves.toMatchObject({
      id: TARGET,
      userRole: { isOwner: true },
    });
  });

  it('refuses a caller without an owner role creating an owner-role account', async () => {
    const { userService } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: PLAIN_ROLE,
    });

    await expect(
      userService.create(ACTOR, {
        email: 'new@svntravel.com',
        password: 'new-password',
        userRoleId: OWNER_ROLE,
      }),
    ).rejects.toBeInstanceOf(AccessDeniedException);
  });

  it('refuses a caller without an owner role promoting anyone to an owner role', async () => {
    const { userService } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: PLAIN_ROLE,
    });

    await expect(
      userService.assignUserRole(TARGET, ACTOR, { userRoleId: OWNER_ROLE }),
    ).rejects.toBeInstanceOf(AccessDeniedException);
  });

  it.each([
    [
      'assign-user-role',
      (userService: UserService) =>
        userService.assignUserRole(TARGET, ACTOR, { userRoleId: PLAIN_ROLE }),
    ],
    [
      'change-email',
      (userService: UserService) =>
        userService.changeEmail(TARGET, ACTOR, { email: NEXT_EMAIL }),
    ],
    [
      'reset-password',
      (userService: UserService) =>
        userService.resetPassword(TARGET, ACTOR, resetUserPasswordRequest),
    ],
    ['disable', (userService: UserService) => userService.disable(TARGET, ACTOR)],
    ['enable', (userService: UserService) => userService.enable(TARGET, ACTOR)],
    ['delete', (userService: UserService) => userService.remove(TARGET, ACTOR)],
  ])('refuses %s on an owner-role holder without an owner role', async (_name, call) => {
    const { userService, statusWriteList, updatedEmailList, removedUserIdList } = createService(
      {
        actorHoldsOwnerRole: false,
        targetRoleId: OWNER_ROLE,
      },
    );

    await expect(call(userService)).rejects.toBeInstanceOf(AccessDeniedException);
    expect(statusWriteList).toEqual([]);
    expect(updatedEmailList).toEqual([]);
    expect(removedUserIdList).toEqual([]);
  });

  it('lets a caller without an owner role edit the profile of an owner-role holder', async () => {
    const { userService } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: OWNER_ROLE,
    });

    await expect(
      userService.update(TARGET, ACTOR, { fullName: 'Lan' }),
    ).resolves.toBeUndefined();
  });

  it.each([
    [
      'reset-password',
      (userService: UserService) =>
        userService.resetPassword(TARGET, ACTOR, resetUserPasswordRequest),
    ],
    ['disable', (userService: UserService) => userService.disable(TARGET, ACTOR)],
    ['enable', (userService: UserService) => userService.enable(TARGET, ACTOR)],
  ])(
    'allows %s on an owner-role holder when the caller holds an owner role',
    async (_n, call) => {
      const { userService } = createService({
        actorHoldsOwnerRole: true,
        targetRoleId: OWNER_ROLE,
      });

      await expect(call(userService)).resolves.toBeUndefined();
    },
  );

  it('allows the Super Admin to disable an owner-role holder', async () => {
    const { userService, statusWriteList } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: OWNER_ROLE,
      canWriteUser: false,
    });

    await expect(userService.disable(TARGET, SUPER_ADMIN_ACTOR)).resolves.toBeUndefined();
    expect(statusWriteList).toEqual([USER_STATUS.DISABLED]);
  });

  it('lets a plain caller touch a plain account', async () => {
    const { userService, statusWriteList } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: PLAIN_ROLE,
    });

    await expect(userService.disable(TARGET, ACTOR)).resolves.toBeUndefined();
    expect(statusWriteList).toEqual([USER_STATUS.DISABLED]);
  });
});

describe('the self guards', () => {
  const selfService = () =>
    createService({ actorHoldsOwnerRole: true, targetRoleId: PLAIN_ROLE }).userService;

  it('refuses changing your own role', async () => {
    await expect(
      selfService().assignUserRole(TARGET, TARGET_ACTOR, { userRoleId: OWNER_ROLE }),
    ).rejects.toBeInstanceOf(UserSelfRoleChangeDeniedException);
  });

  it('refuses disabling your own account', async () => {
    await expect(selfService().disable(TARGET, TARGET_ACTOR)).rejects.toBeInstanceOf(
      UserSelfDisableDeniedException,
    );
  });

  it('refuses resetting your own password here', async () => {
    await expect(
      selfService().resetPassword(TARGET, TARGET_ACTOR, resetUserPasswordRequest),
    ).rejects.toBeInstanceOf(UserSelfPasswordResetDeniedException);
  });

  it('refuses changing your own email here', async () => {
    await expect(
      selfService().changeEmail(TARGET, TARGET_ACTOR, { email: NEXT_EMAIL }),
    ).rejects.toBeInstanceOf(UserSelfEmailChangeDeniedException);
  });

  it('refuses deleting your own account', async () => {
    await expect(selfService().remove(TARGET, TARGET_ACTOR)).rejects.toBeInstanceOf(
      UserSelfDeleteDeniedException,
    );
  });
});

describe('UserService.remove', () => {
  it.each([USER_STATUS.ACTIVE, USER_STATUS.DISABLED])(
    'deletes an account that is %s',
    async (targetStatus) => {
      const { userService, removedUserIdList } = createService({
        actorHoldsOwnerRole: true,
        targetRoleId: PLAIN_ROLE,
        targetStatus,
      });

      await expect(userService.remove(TARGET, ACTOR)).resolves.toBeUndefined();
      expect(removedUserIdList).toEqual([TARGET]);
    },
  );
});

describe('UserService.resetPassword', () => {
  it('refuses when the caller password is wrong, and writes nothing', async () => {
    const { userService, passwordWriteList, noticeList } = createService({
      actorHoldsOwnerRole: true,
      targetRoleId: PLAIN_ROLE,
    });

    await expect(
      userService.resetPassword(TARGET, ACTOR, {
        ...resetUserPasswordRequest,
        currentPassword: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(CurrentPasswordInvalidException);
    expect(passwordWriteList).toEqual([]);
    expect(noticeList).toEqual([]);
  });

  it('writes the new password and tells the account holder, with no password in the notice', async () => {
    const { userService, passwordWriteList, noticeList } = createService({
      actorHoldsOwnerRole: true,
      targetRoleId: PLAIN_ROLE,
    });

    await userService.resetPassword(TARGET, ACTOR, resetUserPasswordRequest);

    expect(passwordWriteList).toEqual([TARGET]);
    expect(noticeList).toEqual([{ kind: 'PASSWORD_RESET_BY_ADMIN', email: CURRENT_EMAIL }]);
  });

  it('checks the current password of the Super Admin against the operator credential', async () => {
    const { userService, passwordWriteList, operatorCredentialLookupList } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: PLAIN_ROLE,
    });

    await userService.resetPassword(TARGET, SUPER_ADMIN_ACTOR, resetUserPasswordRequest);

    expect(operatorCredentialLookupList).toEqual(['operator-uuid']);
    expect(passwordWriteList).toEqual([TARGET]);
  });

  it('gives an account with no local credential one', async () => {
    const { userService, passwordWriteList, createdCredentialList } = createService({
      actorHoldsOwnerRole: true,
      targetRoleId: PLAIN_ROLE,
      targetHasLocalCredential: false,
    });

    await userService.resetPassword(TARGET, ACTOR, resetUserPasswordRequest);

    expect(createdCredentialList).toEqual([TARGET]);
    expect(passwordWriteList).toEqual([]);
  });
});

describe('UserService.changeEmail', () => {
  it.each([
    [
      'an owner, on an active account',
      { actorHoldsOwnerRole: true, targetRoleId: PLAIN_ROLE, targetStatus: USER_STATUS.ACTIVE },
    ],
    [
      'an owner, on a locked account',
      {
        actorHoldsOwnerRole: true,
        targetRoleId: PLAIN_ROLE,
        targetStatus: USER_STATUS.DISABLED,
      },
    ],
    ['an owner, on another owner', { actorHoldsOwnerRole: true, targetRoleId: OWNER_ROLE }],
    [
      'a caller with UPDATE USER, on an active account',
      {
        actorHoldsOwnerRole: false,
        targetRoleId: PLAIN_ROLE,
        targetStatus: USER_STATUS.ACTIVE,
      },
    ],
  ])(
    'lets %s change the email, voids its live reset links and tells the old address',
    async (_label, input) => {
      const { userService, updatedEmailList, consumedKindList, noticeList } =
        createService(input);

      await userService.changeEmail(TARGET, ACTOR, { email: NEXT_EMAIL });

      expect(updatedEmailList).toEqual([NEXT_EMAIL]);
      expect(consumedKindList).toEqual([VERIFICATION_KIND.PASSWORD_RESET_LINK]);
      expect(noticeList).toEqual([
        { kind: 'EMAIL_CHANGE_BY_ADMIN', email: CURRENT_EMAIL, newEmail: NEXT_EMAIL },
      ]);
    },
  );

  it('refuses a caller without UPDATE USER', async () => {
    const { userService, updatedEmailList, noticeList } = createService({
      actorHoldsOwnerRole: false,
      targetRoleId: PLAIN_ROLE,
      canWriteUser: false,
    });

    await expect(
      userService.changeEmail(TARGET, ACTOR, { email: NEXT_EMAIL }),
    ).rejects.toBeInstanceOf(AccessDeniedException);
    expect(updatedEmailList).toEqual([]);
    expect(noticeList).toEqual([]);
  });

  it('writes nothing when the address is unchanged', async () => {
    const { userService, updatedEmailList, consumedKindList, noticeList } = createService({
      actorHoldsOwnerRole: true,
      targetRoleId: PLAIN_ROLE,
    });

    await userService.changeEmail(TARGET, ACTOR, { email: CURRENT_EMAIL });

    expect(updatedEmailList).toEqual([]);
    expect(consumedKindList).toEqual([]);
    expect(noticeList).toEqual([]);
  });

  it('answers USER_EMAIL_TAKEN when another account holds the address, and sends no notice', async () => {
    const { userService, noticeList } = createService({
      actorHoldsOwnerRole: true,
      targetRoleId: PLAIN_ROLE,
      writeError: new UniqueConstraintViolationError(),
    });

    await expect(
      userService.changeEmail(TARGET, ACTOR, { email: NEXT_EMAIL }),
    ).rejects.toBeInstanceOf(UserEmailTakenException);
    expect(noticeList).toEqual([]);
  });
});
