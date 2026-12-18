import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  type Banner,
  type Brand,
  type SiteSettingResponse,
  type Social,
  type UpdateSiteSettingRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { toMediaKey } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import type {
  SiteSettingBlockName,
  SiteSettingBlockValue,
} from './repositories/site-setting.payload.js';
import { SiteSettingRepository } from './repositories/site-setting.repository.js';
import { toSiteSettingResponse } from './site-setting.mapper.js';

const EMPTY_SITE_SETTING: SiteSettingResponse = {
  maintenanceMode: false,
  siteName: null,
  seoTitle: null,
  seoDescription: null,
  faviconUrl: null,
  logoUrl: null,
  contactEmail: null,
  contactPhone: null,
  contactAddress: null,
  openingHours: [],
  landingVideoUrl: null,
  socials: [],
  banners: [],
  brands: [],
  updatedAt: null,
};

@Injectable()
export class SiteSettingService {
  constructor(
    private readonly siteSettingRepository: SiteSettingRepository,
    private readonly mediaRepository: MediaRepository,
    private readonly userRepository: UserRepository,
    private readonly storageService: StorageService,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  async find(): Promise<SiteSettingResponse> {
    const siteSetting = await this.siteSettingRepository.findDetail();

    return siteSetting
      ? toSiteSettingResponse(siteSetting, this.storageService)
      : EMPTY_SITE_SETTING;
  }

  async findSettings(actor: Actor): Promise<SiteSettingResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.SITE_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return this.find();
  }

  async update(
    actor: Actor,
    updateSiteSettingRequest: UpdateSiteSettingRequest,
  ): Promise<SiteSettingResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.SITE_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const { faviconUrl, logoUrl, ...plainField } = updateSiteSettingRequest;
    const faviconKey = faviconUrl && toMediaKey(faviconUrl, this.storageService);
    const logoKey = logoUrl && toMediaKey(logoUrl, this.storageService);
    await this.assertMediaKeysExist(
      [faviconKey, logoKey].filter((key) => typeof key === 'string'),
    );

    const siteSetting = await this.siteSettingRepository.update({
      ...plainField,
      faviconKey,
      logoKey,
    });

    return toSiteSettingResponse(siteSetting, this.storageService);
  }

  async replaceSocials(actor: Actor, value: Social[]): Promise<SiteSettingResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.SITE_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return this.replaceBlock('socials', value);
  }

  async replaceBanners(actor: Actor, value: Banner[]): Promise<SiteSettingResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.SITE_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const bannerList = value.map(({ imageUrl, ...bannerField }) => ({
      ...bannerField,
      imageKey: toMediaKey(imageUrl, this.storageService),
    }));
    await this.assertMediaKeysExist(bannerList.map((banner) => banner.imageKey));

    return this.replaceBlock('banners', bannerList);
  }

  async replaceBrands(actor: Actor, value: Brand[]): Promise<SiteSettingResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.SITE_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const brandList = value.map(({ logoUrl, ...brandField }) => ({
      ...brandField,
      ...(logoUrl !== undefined && { logoKey: toMediaKey(logoUrl, this.storageService) }),
    }));
    await this.assertMediaKeysExist(
      brandList.flatMap((brand) => (brand.logoKey ? [brand.logoKey] : [])),
    );

    return this.replaceBlock('brands', brandList);
  }

  private async replaceBlock<TBlockName extends SiteSettingBlockName>(
    blockName: TBlockName,
    value: SiteSettingBlockValue[TBlockName],
  ): Promise<SiteSettingResponse> {
    const siteSetting = await this.siteSettingRepository.replaceBlock(blockName, value);

    return toSiteSettingResponse(siteSetting, this.storageService);
  }

  private async assertMediaKeysExist(mediaKeyList: string[]): Promise<void> {
    const uniqueMediaKeyList = [...new Set(mediaKeyList)];
    const existingMediaKeyList =
      await this.mediaRepository.findExistingKeys(uniqueMediaKeyList);
    if (existingMediaKeyList.length !== uniqueMediaKeyList.length) {
      throw new MediaNotFoundException();
    }
  }
}
