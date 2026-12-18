import type { CaptchaSettingResponse } from '@svntravel/contract';

import type { CaptchaVerifyInput } from './captcha.interface.js';

export abstract class CaptchaService {
  abstract verifyToken(captchaVerifyInput: CaptchaVerifyInput): Promise<boolean>;
  abstract findCaptchaSetting(): CaptchaSettingResponse;
}
