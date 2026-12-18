import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND, SOCIAL_PLATFORM } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { MediaRepository } from '#src/media/repositories/media.repository.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import type {
  SiteSettingBlockName,
  SiteSettingPayload,
} from './repositories/site-setting.payload.js';
import type { SiteSettingRepository } from './repositories/site-setting.repository.js';
import { SiteSettingService } from './site-setting.service.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const MEDIA_BASE_URL = 'https://cms-media.svntravel.com/';
const STORED_MEDIA_KEY = 'logo.png';

const SITE_SETTING: SiteSettingPayload = {
  maintenanceMode: false,
  siteName: 'SVN Travel',
  seoTitle: null,
  seoDescription: null,
  faviconKey: null,
  logoKey: STORED_MEDIA_KEY,
  contactEmail: null,
  contactPhone: null,
  contactAddress: null,
  openingHours: [],
  landingVideoUrl: null,
  socials: [],
  banners: [],
  brands: [],
  updatedAt: '2026-01-01T00:00:00.000Z',
};

interface BlockWrite {
  blockName: SiteSettingBlockName;
  value: unknown;
}

function createService(storedSiteSetting: SiteSettingPayload | null) {
  const updateInputList: unknown[] = [];
  const blockWriteList: BlockWrite[] = [];

  const siteSettingRepository = {
    findDetail: () => Promise.resolve(storedSiteSetting),
    update: (siteSettingInput: Partial<SiteSettingPayload>) => {
      updateInputList.push(siteSettingInput);
      return Promise.resolve({ ...SITE_SETTING, ...siteSettingInput });
    },
    replaceBlock: (blockName: SiteSettingBlockName, value: unknown) => {
      blockWriteList.push({ blockName, value });
      return Promise.resolve({ ...SITE_SETTING, [blockName]: value });
    },
  } as unknown as SiteSettingRepository;

  const siteSettingService = new SiteSettingService(
    siteSettingRepository,
    {
      findExistingKeys: (mediaKeyList: string[]) =>
        Promise.resolve(mediaKeyList.filter((mediaKey) => mediaKey === STORED_MEDIA_KEY)),
    } as unknown as MediaRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    {
      getPublicUrl: (key: string) => `${MEDIA_BASE_URL}${key}`,
      getKeyFromPublicUrl: (publicUrl: string) =>
        publicUrl.startsWith(MEDIA_BASE_URL) ? publicUrl.slice(MEDIA_BASE_URL.length) : null,
    } as unknown as StorageService,
  );

  return { siteSettingService, updateInputList, blockWriteList };
}

describe('SiteSettingService.find', () => {
  it('returns the stored settings with public image URLs', async () => {
    const { siteSettingService } = createService(SITE_SETTING);

    await expect(siteSettingService.find()).resolves.toMatchObject({
      siteName: 'SVN Travel',
      logoUrl: `${MEDIA_BASE_URL}${STORED_MEDIA_KEY}`,
    });
  });

  it('returns empty settings when none are stored yet', async () => {
    const { siteSettingService } = createService(null);

    await expect(siteSettingService.find()).resolves.toMatchObject({
      siteName: null,
      socials: [],
      updatedAt: null,
    });
  });
});

describe('SiteSettingService.findSettings', () => {
  it('returns the stored settings to a caller allowed to read them', async () => {
    const { siteSettingService } = createService(SITE_SETTING);

    await expect(siteSettingService.findSettings(ACTOR)).resolves.toMatchObject({
      siteName: 'SVN Travel',
    });
  });
});

describe('SiteSettingService.update', () => {
  it('stores the logo by its media key', async () => {
    const { siteSettingService, updateInputList } = createService(SITE_SETTING);

    await siteSettingService.update(ACTOR, {
      siteName: 'SVN Travel Vietnam',
      logoUrl: `${MEDIA_BASE_URL}${STORED_MEDIA_KEY}`,
    });

    expect(updateInputList).toEqual([
      { siteName: 'SVN Travel Vietnam', logoKey: STORED_MEDIA_KEY },
    ]);
  });

  it('answers MEDIA_NOT_FOUND for a favicon the library does not hold, and writes nothing', async () => {
    const { siteSettingService, updateInputList } = createService(SITE_SETTING);

    await expect(
      siteSettingService.update(ACTOR, { faviconUrl: `${MEDIA_BASE_URL}missing.png` }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(updateInputList).toEqual([]);
  });
});

describe('SiteSettingService.replaceSocials', () => {
  it('replaces the social links', async () => {
    const { siteSettingService, blockWriteList } = createService(SITE_SETTING);
    const socialList = [
      {
        id: 'facebook',
        platform: SOCIAL_PLATFORM.FACEBOOK,
        url: 'https://facebook.com/svntravel',
        isActive: true,
      },
    ];

    await siteSettingService.replaceSocials(ACTOR, socialList);

    expect(blockWriteList).toEqual([{ blockName: 'socials', value: socialList }]);
  });
});

describe('SiteSettingService.replaceBanners', () => {
  it('replaces the banners, each image stored by its media key', async () => {
    const { siteSettingService, blockWriteList } = createService(SITE_SETTING);

    await siteSettingService.replaceBanners(ACTOR, [
      { id: 'banner-1', imageUrl: `${MEDIA_BASE_URL}${STORED_MEDIA_KEY}` },
    ]);

    expect(blockWriteList).toEqual([
      { blockName: 'banners', value: [{ id: 'banner-1', imageKey: STORED_MEDIA_KEY }] },
    ]);
  });

  it('answers MEDIA_NOT_FOUND for an image outside the media library, and writes nothing', async () => {
    const { siteSettingService, blockWriteList } = createService(SITE_SETTING);

    await expect(
      siteSettingService.replaceBanners(ACTOR, [
        { id: 'banner-1', imageUrl: 'https://example.com/banner.jpg' },
      ]),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(blockWriteList).toEqual([]);
  });
});

describe('SiteSettingService.replaceBrands', () => {
  it('replaces the brands, each logo stored by its media key', async () => {
    const { siteSettingService, blockWriteList } = createService(SITE_SETTING);

    await siteSettingService.replaceBrands(ACTOR, [
      {
        id: 'brand-1',
        name: 'Example Airline',
        logoUrl: `${MEDIA_BASE_URL}${STORED_MEDIA_KEY}`,
      },
      { id: 'brand-2', name: 'Davines' },
    ]);

    expect(blockWriteList).toEqual([
      {
        blockName: 'brands',
        value: [
          { id: 'brand-1', name: 'Example Airline', logoKey: STORED_MEDIA_KEY },
          { id: 'brand-2', name: 'Davines' },
        ],
      },
    ]);
  });
});
