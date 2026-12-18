import { Controller, Get, HttpStatus } from '@nestjs/common';
import type { AppInfoResponse, HttpResponse } from '@svntravel/contract';

import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  findAppInfo(): HttpResponse<AppInfoResponse> {
    const appInfo = this.appService.findAppInfo();

    return { statusCode: HttpStatus.OK, message: 'Api is running', data: appInfo };
  }
}
