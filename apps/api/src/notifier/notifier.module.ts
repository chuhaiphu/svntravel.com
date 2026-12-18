import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { SmtpSettingRepositoryModule } from '#src/smtp-setting/repositories/smtp-setting-repository.module.js';
import smtpSettingConfig from '#src/smtp-setting/smtp-setting.config.js';

import { LogMailService } from './mail/mail.log.service.js';
import { MailService } from './mail/mail.service.js';
import { SmtpMailService } from './mail/mail.smtp.service.js';
import notifierConfig, { type NotifierConfig } from './notifier.config.js';
import { NotifierService } from './notifier.service.js';

@Module({
  imports: [
    ConfigModule.forFeature(notifierConfig),
    ConfigModule.forFeature(smtpSettingConfig),
    SmtpSettingRepositoryModule,
  ],
  providers: [
    SmtpMailService,
    LogMailService,
    {
      provide: MailService,
      useFactory: (
        config: NotifierConfig,
        smtp: SmtpMailService,
        log: LogMailService,
      ): MailService => {
        switch (config.mailDriver) {
          case 'smtp':
            return smtp;
          case 'log':
            return log;
        }
      },
      inject: [notifierConfig.KEY, SmtpMailService, LogMailService],
    },
    NotifierService,
  ],
  exports: [NotifierService],
})
export class NotifierModule {}
