import type { SiteSettingResponse } from '@svntravel/contract';

import type { StorageService } from '#src/storage/storage.service.js';

import type { SiteSettingPayload } from './repositories/site-setting.payload.js';

export const toSiteSettingResponse = (
  siteSetting: SiteSettingPayload,
  storageService: StorageService,
): SiteSettingResponse => {
  const { faviconKey, logoKey, banners, brands, ...siteSettingField } = siteSetting;
  const toPublicUrl = (key: string) => storageService.getPublicUrl(key);

  return {
    ...siteSettingField,
    faviconUrl: faviconKey ? toPublicUrl(faviconKey) : null,
    logoUrl: logoKey ? toPublicUrl(logoKey) : null,
    banners: banners.map(({ imageKey, ...bannerField }) => ({
      ...bannerField,
      imageUrl: toPublicUrl(imageKey),
    })),
    brands: brands.map(({ logoKey: brandLogoKey, ...brandField }) => ({
      ...brandField,
      ...(brandLogoKey !== undefined && { logoUrl: toPublicUrl(brandLogoKey) }),
    })),
  };
};
