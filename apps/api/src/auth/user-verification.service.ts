import { type HttpException, Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';

import type { VerificationKind } from '#src/_common/constants/verification.constant.js';
import { generateNumericOtp } from '#src/_common/utils/generator/string-generator/generate-numeric-otp.js';
import { generateOpaqueToken } from '#src/_common/utils/generator/string-generator/generate-opaque-token.js';
import { generateSha256Hash } from '#src/_common/utils/generator/string-generator/generate-sha256-hash.js';

import authConfig from './auth.config.js';
import { UserVerificationRepository } from './repositories/user-verification.repository.js';

@Injectable()
export class UserVerificationService {
  constructor(
    private readonly userVerificationRepository: UserVerificationRepository,
    @Inject(authConfig.KEY)
    private readonly authConf: ConfigType<typeof authConfig>,
  ) {}

  async issueOtp(
    kind: VerificationKind,
    userId: string,
    options: { target?: string } = {},
  ): Promise<string> {
    await this.userVerificationRepository.consumeLiveByUser(userId, kind);

    const code = generateNumericOtp();
    const tokenHash = generateSha256Hash(code);
    const expiresAt = new Date(Date.now() + this.authConf.verification.otpTtl);
    await this.userVerificationRepository.create(
      userId,
      kind,
      tokenHash,
      expiresAt,
      options.target,
    );

    return code;
  }

  async verifyOtp(
    kind: VerificationKind,
    userId: string,
    code: string,
    createInvalidException: () => HttpException,
  ): Promise<{ id: string; target: string | null }> {
    const verification = await this.userVerificationRepository.findLatestLiveOtpByUser(
      userId,
      kind,
      this.authConf.verification.maxAttempts,
    );
    if (!verification) throw createInvalidException();

    const codeHash = generateSha256Hash(code);
    if (verification.tokenHash !== codeHash) {
      await this.userVerificationRepository.incrementAttempts(verification.id);
      throw createInvalidException();
    }

    return { id: verification.id, target: verification.target };
  }

  async issueLinkToken(kind: VerificationKind, userId: string): Promise<string> {
    const token = generateOpaqueToken();
    const tokenHash = generateSha256Hash(token);
    const expiresAt = new Date(Date.now() + this.authConf.verification.linkTokenTtl);
    await this.userVerificationRepository.create(userId, kind, tokenHash, expiresAt);

    return token;
  }

  async verifyLinkToken(
    kind: VerificationKind,
    token: string,
    createInvalidException: () => HttpException,
  ): Promise<{ id: string; userId: string }> {
    const tokenHash = generateSha256Hash(token);
    const verification = await this.userVerificationRepository.findLiveByTokenHash(
      tokenHash,
      kind,
    );
    if (!verification) throw createInvalidException();

    return verification;
  }
}
