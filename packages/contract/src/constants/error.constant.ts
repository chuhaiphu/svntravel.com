export const ERROR_RESOURCE = {
  PAGE: 'PAGE',
  TOUR: 'TOUR',
  BLOG: 'BLOG',
  TOUR_CATEGORY: 'TOUR_CATEGORY',
  BLOG_CATEGORY: 'BLOG_CATEGORY',
  GENERAL: 'GENERAL',
  BANNERS: 'BANNERS',
  BRANDS: 'BRANDS',
  USER: 'USER',
} as const;

export type ErrorResource = (typeof ERROR_RESOURCE)[keyof typeof ERROR_RESOURCE];
