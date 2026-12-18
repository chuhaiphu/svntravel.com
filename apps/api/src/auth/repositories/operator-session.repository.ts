import type { SignInContext } from '../auth.interface.js';

export abstract class OperatorSessionRepository {
  abstract findLiveByTokenHash(tokenHash: string): Promise<{ operatorId: string } | null>;

  abstract create(
    operatorId: string,
    tokenHash: string,
    expiresAt: Date,
    signInContext: SignInContext,
  ): Promise<void>;

  abstract revokeByTokenHash(tokenHash: string): Promise<void>;

  abstract revokeAllByOperator(operatorId: string): Promise<void>;
}
