import { ONE_HOUR, ONE_MINUTE } from './time.constant.js';

export const PASSWORD_SALT_ROUNDS = 10;

export const LINK_TOKEN_TTL_MS = ONE_HOUR;
export const PASSWORD_RESET_LINK_COOLDOWN_MS = 5 * ONE_MINUTE;

export const OTP_TTL_MS = 10 * ONE_MINUTE;
export const OTP_MAX_ATTEMPTS = 5;

export const TOKEN_ISSUER = {
  user: 'svntravel/user',
  operator: 'svntravel/operator',
} as const;
