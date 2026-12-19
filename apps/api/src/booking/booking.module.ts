import { Module } from '@nestjs/common';

import { AuthModule } from '#src/auth/auth.module.js';
import { CaptchaModule } from '#src/captcha/captcha.module.js';
import { NotifierModule } from '#src/notifier/notifier.module.js';
import { TourRepositoryModule } from '#src/tour/repositories/tour-repository.module.js';
import { UserRepositoryModule } from '#src/user/repositories/user-repository.module.js';

import { BookingCmsController } from './booking.cms.controller.js';
import { BookingController } from './booking.controller.js';
import { BookingService } from './booking.service.js';
import { BookingRepositoryModule } from './repositories/booking-repository.module.js';

@Module({
  imports: [
    BookingRepositoryModule,
    TourRepositoryModule,
    UserRepositoryModule,
    AuthModule,
    NotifierModule,
    CaptchaModule,
  ],
  controllers: [BookingController, BookingCmsController],
  providers: [BookingService],
})
export class BookingModule {}
