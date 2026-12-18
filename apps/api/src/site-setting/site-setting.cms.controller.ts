import { Body, Controller, Get, HttpStatus, Patch, Put, UseGuards } from '@nestjs/common';
import {
  replaceBannersSchema,
  replaceBrandsSchema,
  replaceSocialsSchema,
  updateSiteSettingSchema,
  type HttpResponse,
  type ReplaceBannersRequest,
  type ReplaceBrandsRequest,
  type ReplaceSocialsRequest,
  type SiteSettingResponse,
  type UpdateSiteSettingRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { SiteSettingService } from './site-setting.service.js';

@Controller('cms/site-settings')
export class SiteSettingCmsController {
  constructor(private readonly siteSettingService: SiteSettingService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getSiteSetting(
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<SiteSettingResponse>> {
    const siteSetting = await this.siteSettingService.findSettings(actor);

    return { statusCode: HttpStatus.OK, message: 'Site settings retrieved', data: siteSetting };
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  async updateSiteSetting(
    @CurrentActor() actor: Actor,
    @Body({ schema: updateSiteSettingSchema })
    updateSiteSettingRequest: UpdateSiteSettingRequest,
  ): Promise<HttpResponse<SiteSettingResponse>> {
    const siteSetting = await this.siteSettingService.update(actor, updateSiteSettingRequest);

    return { statusCode: HttpStatus.OK, message: 'Site settings updated', data: siteSetting };
  }

  @Put('socials')
  @UseGuards(JwtAuthGuard)
  async replaceSocials(
    @CurrentActor() actor: Actor,
    @Body({ schema: replaceSocialsSchema })
    replaceSocialsRequest: ReplaceSocialsRequest,
  ): Promise<HttpResponse<SiteSettingResponse>> {
    const siteSetting = await this.siteSettingService.replaceSocials(
      actor,
      replaceSocialsRequest.value,
    );

    return { statusCode: HttpStatus.OK, message: 'Socials replaced', data: siteSetting };
  }

  @Put('banners')
  @UseGuards(JwtAuthGuard)
  async replaceBanners(
    @CurrentActor() actor: Actor,
    @Body({ schema: replaceBannersSchema })
    replaceBannersRequest: ReplaceBannersRequest,
  ): Promise<HttpResponse<SiteSettingResponse>> {
    const siteSetting = await this.siteSettingService.replaceBanners(
      actor,
      replaceBannersRequest.value,
    );

    return { statusCode: HttpStatus.OK, message: 'Banners replaced', data: siteSetting };
  }

  @Put('brands')
  @UseGuards(JwtAuthGuard)
  async replaceBrands(
    @CurrentActor() actor: Actor,
    @Body({ schema: replaceBrandsSchema })
    replaceBrandsRequest: ReplaceBrandsRequest,
  ): Promise<HttpResponse<SiteSettingResponse>> {
    const siteSetting = await this.siteSettingService.replaceBrands(
      actor,
      replaceBrandsRequest.value,
    );

    return { statusCode: HttpStatus.OK, message: 'Brands replaced', data: siteSetting };
  }
}
