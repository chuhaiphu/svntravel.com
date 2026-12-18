import { describe, expect, it } from '@jest/globals';
import { JwtService } from '@nestjs/jwt';
import { USER_STATUS, type UserStatus } from '@svntravel/contract';

import { TOKEN_ISSUER } from '#src/_common/constants/auth.constant.js';
import { VERIFICATION_KIND } from '#src/_common/constants/verification.constant.js';
import {
  AccountDisabledException,
  EmailChangeCodeInvalidException,
  InvalidCredentialsException,
  RefreshTokenInvalidException,
  ResetTokenInvalidException,
} from '#src/_common/exceptions/auth.exception.js';
import { generateSha256Hash } from '#src/_common/utils/generator/string-generator/generate-sha256-hash.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import type { OtpVerificationPayload } from './auth.interface.js';
import type { UserCredentialRepository } from './repositories/user-credential.repository.js';
import type { UserSessionRepository } from './repositories/user-session.repository.js';
import type { UserVerificationRepository } from './repositories/user-verification.repository.js';
import { UserAuthService } from './user-auth.service.js';
import { UserVerificationService } from './user-verification.service.js';

const USER_ID = 'user-uuid';
const EMAIL = 'lan@svntravel.com';
const PASSWORD = 'Password123!';
const PASSWORD_HASH = '$2b$10$boWAoa/BWVTCQj27LdBXbuV4YuZ1PcpHmPub3OWjXYPEBE3kwfA0e';
const RAW_REFRESH_TOKEN = 'raw-refresh-token';
const RAW_RESET_TOKEN = 'raw-reset-token';

const jwtService = new JwtService();

const authConf = {
  jwt: { secret: 'test-secret', algorithm: 'HS256', ttl: 900_000 },
  refresh: { ttl: 604_800_000 },
  resetLink: {
    cooldown: 300_000,
    url: { protocol: 'http', host: 'x', path: '/p' },
  },
  verification: { otpTtl: 600_000, linkTokenTtl: 3_600_000, maxAttempts: 5 },
};

type OtpVerificationRow = OtpVerificationPayload & { attempts: number };

interface ServiceInput {
  user?: {
    id: string;
    email: string;
    fullName: string | null;
    avatarKey: string | null;
    status: UserStatus;
  } | null;
  passwordHash?: string | null;
  resetTarget?: { id: string; hasLocalAuth: boolean } | null;
  isSentAtUpdated?: boolean;
  session?: { userId: string } | null;
  resetVerification?: { id: string; userId: string } | null;
  otpVerification?: OtpVerificationRow | null;
}

function createService(input: ServiceInput) {
  const attemptList: string[] = [];
  const consumedKindList: string[] = [];
  const lastSentBeforeList: Date[] = [];
  const createdKindList: string[] = [];
  const resetEmailList: string[] = [];

  const userRepository = {
    findSignInUserByEmail: () => Promise.resolve(input.user ?? null),
    findResetTarget: () => Promise.resolve(input.resetTarget ?? null),
    findStatus: () => Promise.resolve(input.user ? { status: input.user.status } : null),
    updateEmail: () => Promise.resolve(),
  } as unknown as UserRepository;

  const userCredentialRepository = {
    findLocalPasswordHash: () =>
      Promise.resolve(
        input.passwordHash === undefined ? null : { passwordHash: input.passwordHash },
      ),
    updateLocalPasswordHash: () => Promise.resolve(),
    tryUpdateLocalPasswordResetSentAt: (_userId: string, lastSentBefore: Date) => {
      lastSentBeforeList.push(lastSentBefore);
      return Promise.resolve(input.isSentAtUpdated ?? true);
    },
  } as unknown as UserCredentialRepository;

  const userSessionRepository = {
    findLiveByTokenHash: () => Promise.resolve(input.session ?? null),
    create: () => Promise.resolve(),
    revokeAllByUser: () => Promise.resolve(),
  } as unknown as UserSessionRepository;

  const userVerificationRepository = {
    findLiveByTokenHash: () => Promise.resolve(input.resetVerification ?? null),
    findLatestLiveOtpByUser: (_userId: string, _kind: string, maxAttempts: number) => {
      const otpVerification = input.otpVerification ?? null;
      const isUnderCap = otpVerification !== null && otpVerification.attempts < maxAttempts;

      return Promise.resolve(isUnderCap ? otpVerification : null);
    },
    create: (_userId: string, kind: string) => {
      createdKindList.push(kind);
      return Promise.resolve();
    },
    consume: () => Promise.resolve(),
    consumeLiveByUser: (_userId: string, kind: string) => {
      consumedKindList.push(kind);
      return Promise.resolve();
    },
    incrementAttempts: (verificationId: string) => {
      attemptList.push(verificationId);
      return Promise.resolve();
    },
  } as unknown as UserVerificationRepository;

  const transactionService = { run: (work: () => Promise<unknown>) => work() };
  const notifierService = {
    sendPasswordReset: (email: string) => {
      resetEmailList.push(email);
    },
  };

  const userVerificationService = new UserVerificationService(
    userVerificationRepository,
    authConf as never,
  );

  const userAuthService = new UserAuthService(
    userRepository,
    userCredentialRepository,
    userSessionRepository,
    userVerificationRepository,
    {} as never,
    transactionService as never,
    jwtService,
    notifierService as never,
    userVerificationService,
    {} as never,
    authConf as never,
  );

  return {
    userAuthService,
    attemptList,
    consumedKindList,
    lastSentBeforeList,
    createdKindList,
    resetEmailList,
  };
}

const userIdentity = { id: USER_ID, email: EMAIL, fullName: null, avatarKey: null };
const activeUser = { ...userIdentity, status: USER_STATUS.ACTIVE };
const disabledUser = { ...userIdentity, status: USER_STATUS.DISABLED };
const signInContext = { ipAddress: '127.0.0.1', userAgent: 'jest' };

describe('UserAuthService.localSignIn', () => {
  it('refuses an email nobody holds, without naming the reason', async () => {
    const { userAuthService } = createService({ user: null });

    await expect(
      userAuthService.localSignIn({ email: EMAIL, password: PASSWORD }, signInContext),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });

  it('refuses a wrong password with the same error as a missing account', async () => {
    const { userAuthService } = createService({
      user: activeUser,
      passwordHash: PASSWORD_HASH,
    });

    await expect(
      userAuthService.localSignIn({ email: EMAIL, password: 'wrong-password' }, signInContext),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });

  it('refuses an account with no local credential', async () => {
    const { userAuthService } = createService({ user: activeUser, passwordHash: null });

    await expect(
      userAuthService.localSignIn({ email: EMAIL, password: PASSWORD }, signInContext),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });

  it('refuses a disabled account even when the password is right', async () => {
    const { userAuthService } = createService({
      user: disabledUser,
      passwordHash: PASSWORD_HASH,
    });

    await expect(
      userAuthService.localSignIn({ email: EMAIL, password: PASSWORD }, signInContext),
    ).rejects.toBeInstanceOf(AccountDisabledException);
  });

  it('issues a token pair for a live account', async () => {
    const { userAuthService } = createService({
      user: activeUser,
      passwordHash: PASSWORD_HASH,
    });

    const result = await userAuthService.localSignIn(
      { email: EMAIL, password: PASSWORD },
      signInContext,
    );

    expect(result.user).toEqual({
      id: USER_ID,
      email: EMAIL,
      fullName: null,
      avatarUrl: null,
      status: USER_STATUS.ACTIVE,
    });
    expect(jwtService.decode<object>(result.token.accessToken)).toMatchObject({
      sub: USER_ID,
      iss: TOKEN_ISSUER.user,
    });
    expect(result.token.refreshToken).toHaveLength(64);
  });
});

describe('UserAuthService.refreshAccessToken', () => {
  it('issues an access token for a live session', async () => {
    const { userAuthService } = createService({
      user: activeUser,
      session: { userId: USER_ID },
    });

    const { accessToken } = await userAuthService.refreshAccessToken(RAW_REFRESH_TOKEN);

    expect(jwtService.decode<object>(accessToken)).toMatchObject({
      sub: USER_ID,
      iss: TOKEN_ISSUER.user,
    });
  });

  it('rejects a refresh token with no live session', async () => {
    const { userAuthService } = createService({ user: activeUser, session: null });

    await expect(userAuthService.refreshAccessToken(RAW_REFRESH_TOKEN)).rejects.toBeInstanceOf(
      RefreshTokenInvalidException,
    );
  });

  it('rejects a live session whose account was disabled since', async () => {
    const { userAuthService } = createService({
      user: disabledUser,
      session: { userId: USER_ID },
    });

    await expect(userAuthService.refreshAccessToken(RAW_REFRESH_TOKEN)).rejects.toBeInstanceOf(
      AccountDisabledException,
    );
  });
});

describe('UserAuthService.forgotPasswordLink', () => {
  const resetTarget = { id: USER_ID, hasLocalAuth: true };

  it('issues and mails a link when the account is past its cooldown', async () => {
    const { userAuthService, lastSentBeforeList, createdKindList, resetEmailList } =
      createService({
        resetTarget,
      });

    const startedAt = Date.now();
    await userAuthService.forgotPasswordLink(EMAIL);
    const finishedAt = Date.now();

    const lastSentBeforeTime = lastSentBeforeList[0].getTime();
    expect(lastSentBeforeTime).toBeGreaterThanOrEqual(startedAt - authConf.resetLink.cooldown);
    expect(lastSentBeforeTime).toBeLessThanOrEqual(finishedAt - authConf.resetLink.cooldown);
    expect(createdKindList).toEqual([VERIFICATION_KIND.PASSWORD_RESET_LINK]);
    expect(resetEmailList).toEqual([EMAIL]);
  });

  it('issues and mails nothing while the account is inside its cooldown', async () => {
    const { userAuthService, createdKindList, resetEmailList } = createService({
      resetTarget,
      isSentAtUpdated: false,
    });

    await expect(userAuthService.forgotPasswordLink(EMAIL)).resolves.toBeUndefined();
    expect(createdKindList).toEqual([]);
    expect(resetEmailList).toEqual([]);
  });

  it('touches nothing for an email nobody holds, and answers the same', async () => {
    const { userAuthService, lastSentBeforeList, createdKindList, resetEmailList } =
      createService({
        resetTarget: null,
      });

    await expect(userAuthService.forgotPasswordLink(EMAIL)).resolves.toBeUndefined();
    expect(lastSentBeforeList).toEqual([]);
    expect(createdKindList).toEqual([]);
    expect(resetEmailList).toEqual([]);
  });
});

describe('UserAuthService.resetPasswordLink', () => {
  it('rejects a token that is expired, consumed or never existed', async () => {
    const { userAuthService } = createService({ resetVerification: null });

    await expect(
      userAuthService.resetPasswordLink(RAW_RESET_TOKEN, 'NewPassword123!'),
    ).rejects.toBeInstanceOf(ResetTokenInvalidException);
  });

  it('accepts a live token', async () => {
    const { userAuthService } = createService({
      resetVerification: { id: 'verification-uuid', userId: USER_ID },
    });

    await expect(
      userAuthService.resetPasswordLink(RAW_RESET_TOKEN, 'NewPassword123!'),
    ).resolves.toBeUndefined();
  });
});

describe('UserAuthService.confirmEmailChange', () => {
  const liveOtp = (attempts: number): OtpVerificationRow => ({
    id: 'verification-uuid',
    tokenHash: generateSha256Hash('123456'),
    attempts,
    target: 'moi@svntravel.com',
  });

  it('accepts the right code and voids the live reset links of the old address', async () => {
    const { userAuthService, consumedKindList } = createService({
      otpVerification: liveOtp(0),
    });

    await expect(
      userAuthService.confirmEmailChange(USER_ID, { code: '123456' }),
    ).resolves.toBeUndefined();
    expect(consumedKindList).toEqual([VERIFICATION_KIND.PASSWORD_RESET_LINK]);
  });

  it('counts a wrong code as an attempt and refuses it', async () => {
    const { userAuthService, attemptList } = createService({ otpVerification: liveOtp(0) });

    await expect(
      userAuthService.confirmEmailChange(USER_ID, { code: '000000' }),
    ).rejects.toBeInstanceOf(EmailChangeCodeInvalidException);
    expect(attemptList).toEqual(['verification-uuid']);
  });

  it('refuses a code that ran out of attempts, without counting another', async () => {
    const { userAuthService, attemptList } = createService({
      otpVerification: liveOtp(authConf.verification.maxAttempts),
    });

    await expect(
      userAuthService.confirmEmailChange(USER_ID, { code: '123456' }),
    ).rejects.toBeInstanceOf(EmailChangeCodeInvalidException);
    expect(attemptList).toEqual([]);
  });

  it('refuses when no live code exists', async () => {
    const { userAuthService } = createService({ otpVerification: null });

    await expect(
      userAuthService.confirmEmailChange(USER_ID, { code: '123456' }),
    ).rejects.toBeInstanceOf(EmailChangeCodeInvalidException);
  });
});
