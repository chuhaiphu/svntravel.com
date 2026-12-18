import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import type { CaptchaSettingResponse } from '@svntravel/contract';

import { CAPTCHA_VERIFY_TIMEOUT_MS } from '#src/_common/constants/captcha.constant.js';

import captchaConfig from './captcha.config.js';
import type { CaptchaVerifyInput } from './captcha.interface.js';
import { CaptchaService } from './captcha.service.js';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

interface SiteverifyResponse {
  success?: boolean;
  action?: string;
  'error-codes'?: string[];
}

@Injectable()
export class TurnstileCaptchaService extends CaptchaService {
  private readonly logger = new Logger(TurnstileCaptchaService.name);

  constructor(
    @Inject(captchaConfig.KEY) private readonly captchaConf: ConfigType<typeof captchaConfig>,
  ) {
    super();
  }

  async verifyToken({ token, action, remoteIp }: CaptchaVerifyInput): Promise<boolean> {
    if (!token) return false;

    const outcome = await this.siteverify({
      secret: this.captchaConf.turnstile.secretKey,
      response: token,
      ...(remoteIp ? { remoteip: remoteIp } : {}),
    });
    if (!outcome) return false;

    if (!outcome.success) {
      this.logger.warn(
        `token refused : ${(outcome['error-codes'] ?? []).join(', ') || 'UNKNOWN'}`,
      );
      return false;
    }

    if (outcome.action !== action) {
      this.logger.warn(`action mismatch : expected ${action}, carried ${outcome.action ?? ''}`);
      return false;
    }

    return true;
  }

  findCaptchaSetting(): CaptchaSettingResponse {
    return { siteKey: this.captchaConf.turnstile.siteKey };
  }

  private async siteverify(body: unknown): Promise<SiteverifyResponse | null> {
    try {
      const response = await fetch(SITEVERIFY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(CAPTCHA_VERIFY_TIMEOUT_MS),
      });

      if (!response.ok) {
        this.logger.error(`siteverify refused with status ${response.status}`);
        return null;
      }

      return (await response.json()) as SiteverifyResponse;
    } catch (error) {
      this.logger.error('siteverify could not be reached', error);
      return null;
    }
  }
}
