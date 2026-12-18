import type { DayOfWeek, SocialPlatform } from '@svntravel/contract';

export interface SocialPayload {
  id: string;
  platform: SocialPlatform;
  url: string;
  isActive: boolean;
}

export interface OpeningHoursPayload {
  dayOfWeek: DayOfWeek[];
  opens: string;
  closes: string;
}

export interface BannerPayload {
  id: string;
  imageKey: string;
  href?: string;
  title?: string;
  subTitle?: string;
}

export interface BrandPayload {
  id: string;
  name: string;
  href?: string;
  logoKey?: string;
}

export type SiteSettingBlockName = 'socials' | 'banners' | 'brands';

export interface SiteSettingBlockValue {
  socials: SocialPayload[];
  banners: BannerPayload[];
  brands: BrandPayload[];
}

export interface SiteSettingPayload {
  maintenanceMode: boolean;
  siteName: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  faviconKey: string | null;
  logoKey: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  contactAddress: string | null;
  openingHours: OpeningHoursPayload[];
  landingVideoUrl: string | null;
  socials: SocialPayload[];
  banners: BannerPayload[];
  brands: BrandPayload[];
  updatedAt: string;
}
