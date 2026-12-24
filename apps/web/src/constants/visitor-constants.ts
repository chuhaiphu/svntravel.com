export const VISITOR_ID_COOKIE_NAME = 'vid';

export const VISITOR_ID_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 400;

export const VISITOR_ID_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: VISITOR_ID_COOKIE_MAX_AGE_SECONDS,
} as const;
