import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  type ConfirmEmailChangeRequest,
  type CurrentUserResponse,
  type EmbeddedUserResponse,
  type RequestEmailChangeRequest,
  type SignInRequest,
  type SignInTokenResponse,
  type UpdateUserProfileRequest,
  USER_STATUS,
} from '@svntravel/contract';
import { expandPermissionCells } from '@svntravel/permission';
import { compare, genSalt, hash } from 'bcrypt';

import { PASSWORD_SALT_ROUNDS, TOKEN_ISSUER } from '#src/_common/constants/auth.constant.js';
import { VERIFICATION_KIND } from '#src/_common/constants/verification.constant.js';
import {
  AccessTokenInvalidException,
  AccountDisabledException,
  CurrentPasswordInvalidException,
  EmailChangeCodeInvalidException,
  InvalidCredentialsException,
  RefreshTokenInvalidException,
  ResetTokenInvalidException,
} from '#src/_common/exceptions/auth.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  UserEmailTakenException,
  UserNotFoundException,
} from '#src/_common/exceptions/user.exception.js';
import { generateOpaqueToken } from '#src/_common/utils/generator/string-generator/generate-opaque-token.js';
import { generateSha256Hash } from '#src/_common/utils/generator/string-generator/generate-sha256-hash.js';
import { toMediaKey } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { NotifierService } from '#src/notifier/notifier.service.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';
import { toEmbeddedUserResponse } from '#src/user/user.mapper.js';

import authConfig from './auth.config.js';
import type { JwtPayload, SignInContext } from './auth.interface.js';
import { toCurrentUserResponse } from './auth.mapper.js';
import { UserCredentialRepository } from './repositories/user-credential.repository.js';
import { UserSessionRepository } from './repositories/user-session.repository.js';
import { UserVerificationRepository } from './repositories/user-verification.repository.js';
import { UserVerificationService } from './user-verification.service.js';

@Injectable()
export class UserAuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userCredentialRepository: UserCredentialRepository,
    private readonly userSessionRepository: UserSessionRepository,
    private readonly userVerificationRepository: UserVerificationRepository,
    private readonly mediaRepository: MediaRepository,
    private readonly transactionService: TransactionService,
    private readonly jwtService: JwtService,
    private readonly notifierService: NotifierService,
    private readonly userVerificationService: UserVerificationService,
    private readonly storageService: StorageService,
    @Inject(authConfig.KEY)
    private readonly authConf: ConfigType<typeof authConfig>,
  ) {}

  async localSignIn(
    signInRequest: SignInRequest,
    context: SignInContext,
  ): Promise<{ user: EmbeddedUserResponse; token: SignInTokenResponse }> {
    const user = await this.userRepository.findSignInUserByEmail(signInRequest.email);
    if (!user) throw new InvalidCredentialsException();

    const localAuth = await this.userCredentialRepository.findLocalPasswordHash(user.id);
    if (!localAuth?.passwordHash) throw new InvalidCredentialsException();
    if (!(await compare(signInRequest.password, localAuth.passwordHash))) {
      throw new InvalidCredentialsException();
    }

    if (user.status === USER_STATUS.DISABLED) throw new AccountDisabledException();

    const token = await this.issueTokens(user.id, context);

    return { user: toEmbeddedUserResponse(user, this.storageService), token };
  }

  async getCurrentUser(userId: string): Promise<CurrentUserResponse> {
    const [user, cellList] = await Promise.all([
      this.userRepository.findCurrentUser(userId),
      this.userRepository.findGrantedPermissionCells(userId),
    ]);

    if (!user) throw new AccessTokenInvalidException('User is no longer valid');

    return toCurrentUserResponse(
      user,
      { permissions: expandPermissionCells(cellList) },
      this.storageService,
    );
  }

  async updateProfile(
    userId: string,
    updateUserProfileRequest: UpdateUserProfileRequest,
  ): Promise<void> {
    const { avatarUrl, ...plainField } = updateUserProfileRequest;
    const avatarKey = avatarUrl && toMediaKey(avatarUrl, this.storageService);
    if (avatarKey) {
      const existingMediaKeyList = await this.mediaRepository.findExistingKeys([avatarKey]);
      if (existingMediaKeyList.length === 0) throw new MediaNotFoundException();
    }

    await this.userRepository.updateProfile(userId, { ...plainField, avatarKey });
  }

  async refreshAccessToken(rawRefreshToken: string): Promise<{ accessToken: string }> {
    const session = await this.userSessionRepository.findLiveByTokenHash(
      generateSha256Hash(rawRefreshToken),
    );
    if (!session) {
      throw new RefreshTokenInvalidException('Refresh token is invalid or has expired');
    }

    const user = await this.userRepository.findStatus(session.userId);
    if (!user) throw new RefreshTokenInvalidException('Refresh token owner no longer exists');
    if (user.status === USER_STATUS.DISABLED) throw new AccountDisabledException();

    return { accessToken: await this.signAccessToken(session.userId) };
  }

  async revokeSession(rawRefreshToken: string): Promise<void> {
    await this.userSessionRepository.revokeByTokenHash(generateSha256Hash(rawRefreshToken));
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.userSessionRepository.revokeAllByUser(userId);
  }

  async forgotPasswordLink(email: string): Promise<void> {
    const user = await this.userRepository.findResetTarget(email);
    if (!user?.hasLocalAuth) return;

    const lastSentBefore = new Date(Date.now() - this.authConf.resetLink.cooldown);
    const rawToken = await this.transactionService.run(async () => {
      const isSentAtUpdated =
        await this.userCredentialRepository.tryUpdateLocalPasswordResetSentAt(
          user.id,
          lastSentBefore,
        );
      if (!isSentAtUpdated) return null;

      return this.userVerificationService.issueLinkToken(
        VERIFICATION_KIND.PASSWORD_RESET_LINK,
        user.id,
      );
    });
    if (!rawToken) return;

    this.notifierService.sendPasswordReset(email, this.buildResetUrl(rawToken));
  }

  async resetPasswordLink(rawToken: string, newPassword: string): Promise<void> {
    const verification = await this.userVerificationService.verifyLinkToken(
      VERIFICATION_KIND.PASSWORD_RESET_LINK,
      rawToken,
      () => new ResetTokenInvalidException('Reset token is invalid or has expired'),
    );

    const passwordHash = await hash(newPassword, await genSalt(PASSWORD_SALT_ROUNDS));

    await this.transactionService.run(async () => {
      await this.userCredentialRepository.updateLocalPasswordHash(
        verification.userId,
        passwordHash,
      );
      await this.userVerificationRepository.consume(verification.id);
      await this.userSessionRepository.revokeAllByUser(verification.userId);
    });
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const localAuth = await this.userCredentialRepository.findLocalPasswordHash(userId);
    if (!localAuth?.passwordHash || !(await compare(currentPassword, localAuth.passwordHash))) {
      throw new CurrentPasswordInvalidException('Current password is invalid');
    }

    const newPasswordHash = await hash(newPassword, await genSalt(PASSWORD_SALT_ROUNDS));

    await this.transactionService.run(async () => {
      await this.userCredentialRepository.updateLocalPasswordHash(userId, newPasswordHash);
      await this.userSessionRepository.revokeAllByUser(userId);
    });
  }

  async requestEmailChange(
    userId: string,
    requestEmailChangeRequest: RequestEmailChangeRequest,
  ): Promise<void> {
    const localAuth = await this.userCredentialRepository.findLocalPasswordHash(userId);
    if (
      !localAuth?.passwordHash ||
      !(await compare(requestEmailChangeRequest.currentPassword, localAuth.passwordHash))
    ) {
      throw new CurrentPasswordInvalidException('Current password is invalid');
    }

    const currentEmail = await this.userRepository.findEmail(userId);
    if (!currentEmail) throw new UserNotFoundException();

    if (await this.userRepository.isEmailTaken(requestEmailChangeRequest.email)) {
      throw new UserEmailTakenException();
    }

    const code = await this.userVerificationService.issueOtp(
      VERIFICATION_KIND.EMAIL_CHANGE_OTP,
      userId,
      { target: requestEmailChangeRequest.email },
    );

    this.notifierService.sendEmailChangeOtp(requestEmailChangeRequest.email, code);
    this.notifierService.sendEmailChangeNotice(currentEmail, requestEmailChangeRequest.email);
  }

  async confirmEmailChange(
    userId: string,
    confirmEmailChangeRequest: ConfirmEmailChangeRequest,
  ): Promise<void> {
    const verification = await this.userVerificationService.verifyOtp(
      VERIFICATION_KIND.EMAIL_CHANGE_OTP,
      userId,
      confirmEmailChangeRequest.code,
      () => new EmailChangeCodeInvalidException('Confirmation code is invalid or has expired'),
    );

    const nextEmail = verification.target;
    if (!nextEmail) {
      throw new EmailChangeCodeInvalidException('Confirmation code is invalid or has expired');
    }

    await this.transactionService.run(async () => {
      await this.userRepository.updateEmail(userId, nextEmail);
      await this.userVerificationRepository.consume(verification.id);
      await this.userVerificationRepository.consumeLiveByUser(
        userId,
        VERIFICATION_KIND.PASSWORD_RESET_LINK,
      );
      await this.userSessionRepository.revokeAllByUser(userId);
    });
  }

  private buildResetUrl(rawToken: string): string {
    const { protocol, host, path } = this.authConf.resetLink.url;
    return `${protocol}://${host}${path}?token=${rawToken}`;
  }

  private async issueTokens(
    userId: string,
    context: SignInContext,
  ): Promise<SignInTokenResponse> {
    const accessToken = await this.signAccessToken(userId);
    const refreshToken = generateOpaqueToken();

    await this.userSessionRepository.create(
      userId,
      generateSha256Hash(refreshToken),
      new Date(Date.now() + this.authConf.refresh.ttl),
      context,
    );

    return { accessToken, refreshToken };
  }

  private signAccessToken(userId: string): Promise<string> {
    const payload: Pick<JwtPayload, 'sub'> = { sub: userId };

    return this.jwtService.signAsync(payload, {
      secret: this.authConf.jwt.secret,
      algorithm: this.authConf.jwt.algorithm,
      issuer: TOKEN_ISSUER.user,
      expiresIn: this.authConf.jwt.ttl / 1000,
    });
  }
}
