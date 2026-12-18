import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { CaptchaModule } from '#src/captcha/captcha.module.js';
import { NotifierModule } from '#src/notifier/notifier.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { ContactSubmissionCmsController } from './contact-submission.cms.controller.js';
import { ContactSubmissionController } from './contact-submission.controller.js';
import { ContactSubmissionService } from './contact-submission.service.js';
import { ContactSubmissionRepositoryModule } from './repositories/contact-submission-repository.module.js';

@Module({
  imports: [
    ContactSubmissionRepositoryModule,
    UserRepositoryModule,
    AuthModule,
    NotifierModule,
    CaptchaModule,
  ],
  controllers: [ContactSubmissionController, ContactSubmissionCmsController],
  providers: [ContactSubmissionService],
})
export class ContactSubmissionModule {}
