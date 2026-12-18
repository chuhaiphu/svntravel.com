import type { DayOfWeek } from '../constants/day-of-week.constant.js';
import type { SocialPlatform } from '../constants/site-setting.constant.js';

export interface SiteSettingSocialResponse {
  id: string;
  platform: SocialPlatform;
  url: string;
  isActive: boolean;
}

export interface SiteSettingBrandResponse {
  id: string;
  name: string;
  href?: string;
  logoUrl?: string;
}

export interface SiteSettingBannerResponse {
  id: string;
  imageUrl: string;
  href?: string;
  title?: string;
  subTitle?: string;
}

export interface SiteSettingOpeningHoursResponse {
  dayOfWeek: DayOfWeek[];
  opens: string;
  closes: string;
}

export interface SiteSettingResponse {
  maintenanceMode: boolean;
  siteName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  faviconUrl: string | null;
  logoUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  contactAddress: string | null;
  openingHours: SiteSettingOpeningHoursResponse[];
  landingVideoUrl: string | null;
  socials: SiteSettingSocialResponse[];
  banners: SiteSettingBannerResponse[];
  brands: SiteSettingBrandResponse[];
  updatedAt: string | null;
}
