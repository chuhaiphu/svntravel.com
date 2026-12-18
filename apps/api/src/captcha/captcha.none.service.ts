import { Injectable } from '@nestjs/common';
import type { CaptchaSettingResponse } from '@svntravel/contract';

import { CaptchaService } from './captcha.service.js';

@Injectable()
export class NoneCaptchaService extends CaptchaService {
  verifyToken(): Promise<boolean> {
    return Promise.resolve(true);
  }

  findCaptchaSetting(): CaptchaSettingResponse {
    return { siteKey: null };
  }
}
