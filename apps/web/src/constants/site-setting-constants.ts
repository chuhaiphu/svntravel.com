import { SOCIAL_PLATFORM, type SocialPlatform } from '@svntravel/contract';

export const FALLBACK_SITE_NAME = 'SVN Travel';

export const FALLBACK_SEO_DESCRIPTION = 'Tours and travel services across Vietnam.';

export const SEO_DESCRIPTION_LENGTH_MAX = 160;

export const SHARED_OPEN_GRAPH = { type: 'website', locale: 'en_US' } as const;

export const SocialPlatformDisplay: Record<SocialPlatform, string> = {
  [SOCIAL_PLATFORM.FACEBOOK]: 'Facebook',
  [SOCIAL_PLATFORM.INSTAGRAM]: 'Instagram',
  [SOCIAL_PLATFORM.TIKTOK]: 'TikTok',
  [SOCIAL_PLATFORM.GOOGLEMAP]: 'Google Maps',
  [SOCIAL_PLATFORM.WHATSAPP]: 'WhatsApp',
  [SOCIAL_PLATFORM.ZALO]: 'Zalo',
  [SOCIAL_PLATFORM.MESSENGER]: 'Messenger',
  [SOCIAL_PLATFORM.VIATOR]: 'Viator',
  [SOCIAL_PLATFORM.TRIPADVISOR]: 'Tripadvisor',
};
