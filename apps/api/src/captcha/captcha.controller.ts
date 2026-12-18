import { Controller, Get, HttpStatus } from '@nestjs/common';
import type { CaptchaSettingResponse, HttpResponse } from '@svntravel/contract';

import { CaptchaService } from './captcha.service.js';

@Controller('captcha-settings')
export class CaptchaController {
  constructor(private readonly captchaService: CaptchaService) {}

  @Get()
  findCaptchaSetting(): HttpResponse<CaptchaSettingResponse> {
    const captchaSetting = this.captchaService.findCaptchaSetting();

    return {
      statusCode: HttpStatus.OK,
      message: 'Captcha setting retrieved',
      data: captchaSetting,
    };
  }
}
