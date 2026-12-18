import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import captchaConfig, { type CaptchaConfig } from './captcha.config.js';
import { CaptchaController } from './captcha.controller.js';
import { NoneCaptchaService } from './captcha.none.service.js';
import { CaptchaService } from './captcha.service.js';
import { TurnstileCaptchaService } from './captcha.turnstile.service.js';

@Module({
  imports: [ConfigModule.forFeature(captchaConfig)],
  controllers: [CaptchaController],
  providers: [
    TurnstileCaptchaService,
    NoneCaptchaService,
    {
      provide: CaptchaService,
      useFactory: (
        config: CaptchaConfig,
        turnstile: TurnstileCaptchaService,
        none: NoneCaptchaService,
      ): CaptchaService => {
        switch (config.driver) {
          case 'turnstile':
            return turnstile;
          case 'none':
            return none;
        }
      },
      inject: [captchaConfig.KEY, TurnstileCaptchaService, NoneCaptchaService],
    },
  ],
  exports: [CaptchaService],
})
export class CaptchaModule {}
