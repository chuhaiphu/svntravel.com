import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { CaptchaModule } from '#src/captcha/captcha.module.js';
import { NotifierModule } from '#src/notifier/notifier.module.js';
import { TourRepositoryModule } from '#src/tour/repositories/tour-repository.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { CustomTourRequestCmsController } from './custom-tour-request.cms.controller.js';
import { CustomTourRequestController } from './custom-tour-request.controller.js';
import { CustomTourRequestService } from './custom-tour-request.service.js';
import { CustomTourRequestRepositoryModule } from './repositories/custom-tour-request-repository.module.js';

@Module({
  imports: [
    CustomTourRequestRepositoryModule,
    TourRepositoryModule,
    UserRepositoryModule,
    AuthModule,
    NotifierModule,
    CaptchaModule,
  ],
  controllers: [CustomTourRequestController, CustomTourRequestCmsController],
  providers: [CustomTourRequestService],
})
export class CustomTourRequestModule {}
