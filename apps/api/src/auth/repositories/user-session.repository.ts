import type { SignInContext } from '../auth.interface.js';

export abstract class UserSessionRepository {
  abstract findLiveByTokenHash(tokenHash: string): Promise<{ userId: string } | null>;

  abstract create(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    signInContext: SignInContext,
  ): Promise<void>;

  abstract revokeByTokenHash(tokenHash: string): Promise<void>;

  abstract revokeAllByUser(userId: string): Promise<void>;
}
