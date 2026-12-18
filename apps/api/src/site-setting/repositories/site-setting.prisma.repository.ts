import { Injectable } from '@nestjs/common';
import { ERROR_RESOURCE, type ErrorViolation } from '@svntravel/contract';

import { SITE_SETTING_SINGLETON_ID } from '#src/_common/constants/site-setting.constant.js';
import type { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import type { SiteSettingRecordInput } from '../site-setting.interface.js';
import type {
  BannerPayload,
  BrandPayload,
  OpeningHoursPayload,
  SiteSettingBlockName,
  SiteSettingBlockValue,
  SiteSettingPayload,
  SocialPayload,
} from './site-setting.payload.js';
import { SiteSettingRepository } from './site-setting.repository.js';

const siteSettingSelect = {
  maintenanceMode: true,
  siteName: true,
  seoTitle: true,
  seoDescription: true,
  faviconKey: true,
  logoKey: true,
  contactEmail: true,
  contactPhone: true,
  contactAddress: true,
  openingHours: true,
  landingVideoUrl: true,
  socials: true,
  banners: true,
  brands: true,
  updatedAt: true,
} satisfies Prisma.SiteSettingSelect;

type SiteSettingRow = Prisma.SiteSettingGetPayload<{ select: typeof siteSettingSelect }>;

const toBlockList = <TBlockItem>(value: unknown): TBlockItem[] =>
  Array.isArray(value) ? (value as TBlockItem[]) : [];

const toSiteSettingPayload = (row: SiteSettingRow): SiteSettingPayload => ({
  ...row,
  openingHours: toBlockList<OpeningHoursPayload>(row.openingHours),
  socials: toBlockList<SocialPayload>(row.socials),
  banners: toBlockList<BannerPayload>(row.banners),
  brands: toBlockList<BrandPayload>(row.brands),
  updatedAt: row.updatedAt.toISOString(),
});

@Injectable()
export class PrismaSiteSettingRepository extends SiteSettingRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findDetail(): Promise<SiteSettingPayload | null> {
    const row = await this.prismaService.client.siteSetting.findUnique({
      where: { id: SITE_SETTING_SINGLETON_ID },
      select: siteSettingSelect,
    });

    return row ? toSiteSettingPayload(row) : null;
  }

  async update(siteSettingRecordInput: SiteSettingRecordInput): Promise<SiteSettingPayload> {
    return this.upsert(siteSettingRecordInput);
  }

  async replaceBlock<TBlockName extends SiteSettingBlockName>(
    blockName: TBlockName,
    value: SiteSettingBlockValue[TBlockName],
  ): Promise<SiteSettingPayload> {
    return this.upsert({ [blockName]: value as unknown as Prisma.InputJsonValue });
  }

  private async upsert(
    data: Omit<Prisma.SiteSettingCreateInput, 'id'>,
  ): Promise<SiteSettingPayload> {
    const row = await this.prismaService.client.siteSetting.upsert({
      where: { id: SITE_SETTING_SINGLETON_ID },
      create: { id: SITE_SETTING_SINGLETON_ID, ...data },
      update: data,
      select: siteSettingSelect,
    });

    return toSiteSettingPayload(row);
  }

  async findByMediaKey(mediaKey: string): Promise<ErrorViolation[]> {
    const siteSetting = await this.findDetail();
    if (!siteSetting) return [];

    return [
      ...(siteSetting.logoKey === mediaKey || siteSetting.faviconKey === mediaKey
        ? [{ resource: ERROR_RESOURCE.GENERAL, id: SITE_SETTING_SINGLETON_ID, name: '' }]
        : []),
      ...siteSetting.banners
        .filter((banner) => banner.imageKey === mediaKey)
        .map((banner) => ({
          resource: ERROR_RESOURCE.BANNERS,
          id: banner.id,
          name: banner.title ?? '',
        })),
      ...siteSetting.brands
        .filter((brand) => brand.logoKey === mediaKey)
        .map((brand) => ({ resource: ERROR_RESOURCE.BRANDS, id: brand.id, name: brand.name })),
    ];
  }
}
