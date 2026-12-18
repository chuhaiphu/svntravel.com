import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from '#src/auth/auth.module.js';
import { NotifierModule } from '#src/notifier/notifier.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { SmtpSettingRepositoryModule } from './repositories/smtp-setting-repository.module.js';
import { SmtpSettingCmsController } from './smtp-setting.cms.controller.js';
import smtpSettingConfig from './smtp-setting.config.js';
import { SmtpSettingService } from './smtp-setting.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(smtpSettingConfig),
    SmtpSettingRepositoryModule,
    UserRepositoryModule,
    AuthModule,
    NotifierModule,
  ],
  controllers: [SmtpSettingCmsController],
  providers: [SmtpSettingService],
})
export class SmtpSettingModule {}
