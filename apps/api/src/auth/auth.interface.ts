import type { ACTOR_KIND } from '@svntravel/contract';
import type { Request } from 'express';

export interface JwtPayload {
  sub: string;
  iss: string;
}

export type Actor =
  | { kind: typeof ACTOR_KIND.USER; userId: string }
  | { kind: typeof ACTOR_KIND.OPERATOR; operatorId: string; isSuperAdmin: boolean };

export interface AuthenticatedRequest extends Request {
  actor: Actor;
}

export interface SignInContext {
  ipAddress: string;
  userAgent: string;
}

export interface OtpVerificationPayload {
  id: string;
  tokenHash: string;
  target: string | null;
}
