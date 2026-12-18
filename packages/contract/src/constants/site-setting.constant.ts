export const BANNER_COUNT_MAX = 6;
export const BRAND_COUNT_MAX = 17;
export const OPENING_HOURS_COUNT_MAX = 14;

export const SOCIAL_PLATFORM = {
  FACEBOOK: 'FACEBOOK',
  INSTAGRAM: 'INSTAGRAM',
  TIKTOK: 'TIKTOK',
  GOOGLEMAP: 'GOOGLEMAP',
  WHATSAPP: 'WHATSAPP',
  ZALO: 'ZALO',
  MESSENGER: 'MESSENGER',
} as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORM)[keyof typeof SOCIAL_PLATFORM];
