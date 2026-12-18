import type { VerificationKind } from '#src/_common/constants/verification.constant.js';

import type { OtpVerificationPayload } from '../auth.interface.js';

export abstract class UserVerificationRepository {
  abstract findLiveByTokenHash(
    tokenHash: string,
    kind: VerificationKind,
  ): Promise<{ id: string; userId: string } | null>;

  abstract findLatestLiveOtpByUser(
    userId: string,
    kind: VerificationKind,
    maxAttempts: number,
  ): Promise<OtpVerificationPayload | null>;

  abstract create(
    userId: string,
    kind: VerificationKind,
    tokenHash: string,
    expiresAt: Date,
    target?: string,
  ): Promise<void>;

  abstract consume(verificationId: string): Promise<void>;

  abstract consumeLiveByUser(userId: string, kind: VerificationKind): Promise<void>;

  abstract incrementAttempts(verificationId: string): Promise<void>;
}
