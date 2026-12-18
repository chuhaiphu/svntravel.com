import { ACCESS_TOKEN_TTL_MS, REFRESH_TOKEN_TTL_MS } from '@svntravel/contract';

const isProduction = process.env.NODE_ENV === 'production';

export const ACCESS_TOKEN_COOKIE_NAME = isProduction ? '__Host-Http-atk' : 'atk';
export const REFRESH_TOKEN_COOKIE_NAME = isProduction ? '__Host-Http-rtk' : 'rtk';
export const ACCESS_TOKEN_EXPIRY_SKEW_MS = 60 * 1000;

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'strict' : 'lax',
  path: '/',
} as const;

export const ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS = ACCESS_TOKEN_TTL_MS / 1000;
export const REFRESH_TOKEN_COOKIE_MAX_AGE_SECONDS = REFRESH_TOKEN_TTL_MS / 1000;

export const CREDENTIAL_REJECTED_PARAM = 'invalid';

export const CMS_PUBLIC_PATH_SET = new Set<string>([
  '/login',
  '/forgot-password',
  '/reset-password',
]);

export const OPERATOR_PUBLIC_PATH_SET = new Set<string>(['/login']);
