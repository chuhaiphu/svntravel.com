import { Controller, Get, HttpStatus } from '@nestjs/common';
import type { HttpResponse, SiteSettingResponse } from '@svntravel/contract';

import { SiteSettingService } from './site-setting.service.js';

@Controller('site-settings')
export class SiteSettingController {
  constructor(private readonly siteSettingService: SiteSettingService) {}

  @Get()
  async getSiteSetting(): Promise<HttpResponse<SiteSettingResponse>> {
    const siteSetting = await this.siteSettingService.find();

    return { statusCode: HttpStatus.OK, message: 'Site settings retrieved', data: siteSetting };
  }
}
