import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';

import { DEFAULT_THROTTLE } from '#src/_common/constants/throttler.constant.js';
import { AppExceptionFilter } from '#src/_common/filters/app-exception.filter.js';
import { ArticleModule } from '#src/article/article.module.js';
import authConfig from '#src/auth/auth.config.js';
import { AuthModule } from '#src/auth/auth.module.js';
import { BookingModule } from '#src/booking/booking.module.js';
import captchaConfig from '#src/captcha/captcha.config.js';
import { ContactSubmissionModule } from '#src/contact-submission/contact-submission.module.js';
import { CustomTourRequestModule } from '#src/custom-tour-request/custom-tour-request.module.js';
import { MediaModule } from '#src/media/media.module.js';
import { MenuModule } from '#src/menu/menu.module.js';
import notifierConfig from '#src/notifier/notifier.config.js';
import { OperatorModule } from '#src/operator/operator.module.js';
import { PageModule } from '#src/page/page.module.js';
import { PermissionModule } from '#src/permission/permission.module.js';
import databaseConfig from '#src/persistence/prisma/database.config.js';
import { SiteSettingModule } from '#src/site-setting/site-setting.module.js';
import { SmtpSettingModule } from '#src/smtp-setting/smtp-setting.module.js';
import storageConfig from '#src/storage/storage.config.js';
import { TourModule } from '#src/tour/tour.module.js';
import { UserModule } from '#src/user/user.module.js';

import appConfig from './app.config.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        authConfig,
        databaseConfig,
        notifierConfig,
        captchaConfig,
        storageConfig,
      ],
    }),
    ThrottlerModule.forRoot({ throttlers: [DEFAULT_THROTTLE] }),
    AuthModule,
    ArticleModule,
    TourModule,
    PageModule,
    SmtpSettingModule,
    MenuModule,
    ContactSubmissionModule,
    BookingModule,
    CustomTourRequestModule,
    MediaModule,
    UserModule,
    PermissionModule,
    SiteSettingModule,
    OperatorModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_FILTER, useClass: AppExceptionFilter }],
})
export class AppModule {}
