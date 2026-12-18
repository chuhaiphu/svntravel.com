import { describe, expect, it } from '@jest/globals';
import { JwtService } from '@nestjs/jwt';
import { ACTOR_KIND } from '@svntravel/contract';
import {
  ACTION_LIST_EXCLUDING_MANAGE,
  RESOURCE_LIST_EXCLUDING_ALL,
} from '@svntravel/permission';

import { TOKEN_ISSUER } from '#src/_common/constants/auth.constant.js';
import {
  CurrentPasswordInvalidException,
  InvalidCredentialsException,
  RefreshTokenInvalidException,
} from '#src/_common/exceptions/auth.exception.js';
import type { OperatorRepository } from '#src/operator/repositories/operator.repository.js';

import { OperatorAuthService } from './operator-auth.service.js';
import type { OperatorCredentialRepository } from './repositories/operator-credential.repository.js';
import type { OperatorSessionRepository } from './repositories/operator-session.repository.js';

const OPERATOR_ID = 'operator-uuid';
const EMAIL = 'superadmin@svntravel.com';
const PASSWORD = 'Password123!';
const PASSWORD_HASH = '$2b$10$boWAoa/BWVTCQj27LdBXbuV4YuZ1PcpHmPub3OWjXYPEBE3kwfA0e';
const RAW_REFRESH_TOKEN = 'raw-refresh-token';

const jwtService = new JwtService();

const authConf = {
  jwt: { secret: 'test-secret', algorithm: 'HS256', ttl: 900_000 },
  refresh: { ttl: 604_800_000 },
};

interface ServiceInput {
  operator?: {
    id: string;
    email: string;
    fullName: string | null;
    isSuperAdmin: boolean;
    createdAt: string;
  } | null;
  passwordHash?: string | null;
  session?: { operatorId: string } | null;
}

function createService(input: ServiceInput) {
  const createdSessionList: string[] = [];
  const writeList: string[] = [];

  const operatorAuthService = new OperatorAuthService(
    {
      findSignInOperatorByEmail: () => Promise.resolve(input.operator ?? null),
      findCurrentOperator: () => Promise.resolve(input.operator ?? null),
      updateProfile: (operatorId: string, request: { fullName?: string | null }) => {
        writeList.push(`updateProfile:${operatorId}:${request.fullName}`);
        return Promise.resolve();
      },
    } as unknown as OperatorRepository,
    {
      findLocalPasswordHash: () =>
        Promise.resolve(
          input.passwordHash === undefined ? null : { passwordHash: input.passwordHash },
        ),
      updateLocalPasswordHash: (operatorId: string) => {
        writeList.push(`updateLocalPasswordHash:${operatorId}`);
        return Promise.resolve();
      },
    } as unknown as OperatorCredentialRepository,
    {
      findLiveByTokenHash: () => Promise.resolve(input.session ?? null),
      create: (operatorId: string) => {
        createdSessionList.push(operatorId);
        return Promise.resolve();
      },
      revokeAllByOperator: (operatorId: string) => {
        writeList.push(`revokeAllByOperator:${operatorId}`);
        return Promise.resolve();
      },
    } as unknown as OperatorSessionRepository,
    {
      run: (work: () => Promise<unknown>) => {
        writeList.push('transaction');
        return work();
      },
    } as never,
    jwtService,
    authConf as never,
  );

  return { operatorAuthService, createdSessionList, writeList };
}

const superAdmin = {
  id: OPERATOR_ID,
  email: EMAIL,
  fullName: null,
  isSuperAdmin: true,
  createdAt: '2026-11-08T00:00:00.000Z',
};
const signInContext = { ipAddress: '127.0.0.1', userAgent: 'jest' };

describe('OperatorAuthService.localSignIn', () => {
  it('refuses an email no operator holds, without naming the reason', async () => {
    const { operatorAuthService } = createService({ operator: null });

    await expect(
      operatorAuthService.localSignIn({ email: EMAIL, password: PASSWORD }, signInContext),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });

  it('refuses a wrong password with the same error as a missing operator', async () => {
    const { operatorAuthService } = createService({
      operator: superAdmin,
      passwordHash: PASSWORD_HASH,
    });

    await expect(
      operatorAuthService.localSignIn(
        { email: EMAIL, password: 'wrong-password' },
        signInContext,
      ),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });

  it('issues a token pair whose access token names the operator issuer', async () => {
    const { operatorAuthService, createdSessionList } = createService({
      operator: superAdmin,
      passwordHash: PASSWORD_HASH,
    });

    const { token } = await operatorAuthService.localSignIn(
      { email: EMAIL, password: PASSWORD },
      signInContext,
    );

    expect(jwtService.decode<object>(token.accessToken)).toMatchObject({
      sub: OPERATOR_ID,
      iss: TOKEN_ISSUER.operator,
    });
    expect(token.refreshToken).toHaveLength(64);
    expect(createdSessionList).toEqual([OPERATOR_ID]);
  });
});

describe('OperatorAuthService.getCurrentOperator', () => {
  it('answers the Super Admin with every permission', async () => {
    const { operatorAuthService } = createService({ operator: superAdmin });

    const currentOperator = await operatorAuthService.getCurrentOperator(OPERATOR_ID);

    expect(currentOperator).toMatchObject({
      kind: ACTOR_KIND.OPERATOR,
      id: OPERATOR_ID,
      email: EMAIL,
      fullName: null,
      isSuperAdmin: true,
      createdAt: '2026-11-08T00:00:00.000Z',
    });
    expect(currentOperator.ability.permissions).toHaveLength(
      RESOURCE_LIST_EXCLUDING_ALL.length * ACTION_LIST_EXCLUDING_MANAGE.length,
    );
  });
});

describe('OperatorAuthService.updateProfile', () => {
  it('writes the full name of the calling operator', async () => {
    const { operatorAuthService, writeList } = createService({ operator: superAdmin });

    await operatorAuthService.updateProfile(OPERATOR_ID, { fullName: 'Trần Văn Kỹ' });

    expect(writeList).toEqual([`updateProfile:${OPERATOR_ID}:Trần Văn Kỹ`]);
  });
});

describe('OperatorAuthService.changePassword', () => {
  it('refuses a wrong current password and writes nothing', async () => {
    const { operatorAuthService, writeList } = createService({
      operator: superAdmin,
      passwordHash: PASSWORD_HASH,
    });

    await expect(
      operatorAuthService.changePassword(OPERATOR_ID, 'wrong-password', 'NewPassword123!'),
    ).rejects.toBeInstanceOf(CurrentPasswordInvalidException);
    expect(writeList).toEqual([]);
  });

  it('writes the new password and revokes every session in one transaction', async () => {
    const { operatorAuthService, writeList } = createService({
      operator: superAdmin,
      passwordHash: PASSWORD_HASH,
    });

    await operatorAuthService.changePassword(OPERATOR_ID, PASSWORD, 'NewPassword123!');

    expect(writeList).toEqual([
      'transaction',
      `updateLocalPasswordHash:${OPERATOR_ID}`,
      `revokeAllByOperator:${OPERATOR_ID}`,
    ]);
  });
});

describe('OperatorAuthService.refreshAccessToken', () => {
  it('issues an access token for a live session', async () => {
    const { operatorAuthService } = createService({
      operator: superAdmin,
      session: { operatorId: OPERATOR_ID },
    });

    const { accessToken } = await operatorAuthService.refreshAccessToken(RAW_REFRESH_TOKEN);

    expect(jwtService.decode<object>(accessToken)).toMatchObject({
      sub: OPERATOR_ID,
      iss: TOKEN_ISSUER.operator,
    });
  });

  it('rejects a refresh token with no live session', async () => {
    const { operatorAuthService } = createService({ operator: superAdmin, session: null });

    await expect(
      operatorAuthService.refreshAccessToken(RAW_REFRESH_TOKEN),
    ).rejects.toBeInstanceOf(RefreshTokenInvalidException);
  });
});
