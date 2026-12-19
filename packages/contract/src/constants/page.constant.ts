export const PAGE_TYPE = {
  LANDING: 'LANDING',
  CONTACT: 'CONTACT',
} as const;

export type PageType = (typeof PAGE_TYPE)[keyof typeof PAGE_TYPE];

export const RESERVED_PAGE_SLUG_SET = new Set([
  'blogs',
  'cms',
  'custom-tour',
  'forgot-password',
  'login',
  'maintenance',
  'reset-password',
  'services',
  'tours',
]);
