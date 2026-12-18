import { describe, expect, it } from '@jest/globals';
import type { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ACTOR_KIND } from '@svntravel/contract';

import { TOKEN_ISSUER } from '#src/_common/constants/auth.constant.js';
import { AccessTokenInvalidException } from '#src/_common/exceptions/auth.exception.js';
import type { OperatorRepository } from '#src/operator/repositories/operator.repository.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import type { AuthenticatedRequest } from './auth.interface.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const SECRET = 'test-secret';
const ACTIVE_USER = 'active-user-uuid';
const SUPER_ADMIN_OPERATOR = 'super-admin-operator-uuid';

const jwtService = new JwtService();

function createGuard(activeUserIdList: string[], operatorIdList: string[] = []) {
  const lookupList: string[] = [];

  const userRepository = {
    isActive: (userId: string) => {
      lookupList.push(userId);
      return Promise.resolve(activeUserIdList.includes(userId));
    },
  } as unknown as UserRepository;

  const operatorRepository = {
    findCurrentOperator: (operatorId: string) => {
      lookupList.push(operatorId);
      return Promise.resolve(
        operatorIdList.includes(operatorId)
          ? { id: operatorId, email: 'superadmin@svntravel.com', isSuperAdmin: true }
          : null,
      );
    },
  } as unknown as OperatorRepository;

  const authConf = {
    jwt: { secret: SECRET, algorithm: 'HS256' },
  };

  return {
    guard: new JwtAuthGuard(jwtService, userRepository, operatorRepository, authConf as never),
    lookupList,
  };
}

const signToken = (payload: object, secret = SECRET, algorithm: 'HS256' | 'HS512' = 'HS256') =>
  jwtService.sign(payload, { secret, algorithm });

function contextFor(credential: { bearer?: string; cookie?: string }) {
  const request = {
    headers: credential.bearer ? { authorization: `Bearer ${credential.bearer}` } : {},
    cookies: credential.cookie ? { atk: credential.cookie } : {},
  } as unknown as AuthenticatedRequest;

  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  return { request, context };
}

const activeUserPayload = { sub: ACTIVE_USER, iss: TOKEN_ISSUER.user };
const activeUserToken = signToken(activeUserPayload);
const superAdminToken = signToken({ sub: SUPER_ADMIN_OPERATOR, iss: TOKEN_ISSUER.operator });

describe('JwtAuthGuard.canActivate', () => {
  it('resolves the caller named by a live token', async () => {
    const { guard } = createGuard([ACTIVE_USER]);
    const { request, context } = contextFor({ bearer: activeUserToken });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.actor).toEqual({ kind: ACTOR_KIND.USER, userId: ACTIVE_USER });
  });

  it('resolves the Operator named by a live operator token', async () => {
    const { guard } = createGuard([], [SUPER_ADMIN_OPERATOR]);
    const { request, context } = contextFor({ bearer: superAdminToken });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.actor).toEqual({
      kind: ACTOR_KIND.OPERATOR,
      operatorId: SUPER_ADMIN_OPERATOR,
      isSuperAdmin: true,
    });
  });

  it('rejects a user token whose sub is the id of an Operator', async () => {
    const { guard } = createGuard([], [SUPER_ADMIN_OPERATOR]);
    const { context } = contextFor({
      bearer: signToken({ sub: SUPER_ADMIN_OPERATOR, iss: TOKEN_ISSUER.user }),
    });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      AccessTokenInvalidException,
    );
  });

  it('rejects an operator token whose sub is the id of a User', async () => {
    const { guard } = createGuard([ACTIVE_USER], []);
    const { context } = contextFor({
      bearer: signToken({ sub: ACTIVE_USER, iss: TOKEN_ISSUER.operator }),
    });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      AccessTokenInvalidException,
    );
  });

  it('rejects a token whose user is gone or no longer active', async () => {
    const { guard } = createGuard([]);
    const { context } = contextFor({ bearer: activeUserToken });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      AccessTokenInvalidException,
    );
  });

  it.each([
    ['a request with no token', {}],
    ['a request that carries the token only in a cookie', { cookie: activeUserToken }],
    ['a token with no sub', { bearer: signToken({ iss: TOKEN_ISSUER.user }) }],
    ['a token with no iss', { bearer: signToken({ sub: ACTIVE_USER }) }],
    [
      'a token from another issuer',
      { bearer: signToken({ ...activeUserPayload, iss: 'another-issuer' }) },
    ],
    [
      'an expired token',
      { bearer: signToken({ ...activeUserPayload, exp: Math.floor(Date.now() / 1000) - 60 }) },
    ],
    [
      'a token signed with another secret',
      { bearer: signToken(activeUserPayload, 'another-secret') },
    ],
    ['a token signed with HS512', { bearer: signToken(activeUserPayload, SECRET, 'HS512') }],
    ['a malformed token', { bearer: 'not-a-jwt' }],
  ])('rejects %s without asking the database', async (_label, credential) => {
    const { guard, lookupList } = createGuard([ACTIVE_USER]);
    const { context } = contextFor(credential);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      AccessTokenInvalidException,
    );
    expect(lookupList).toHaveLength(0);
  });
});
