import { Module } from '@nestjs/common';

import { PrismaModule } from '#src/persistence/prisma/prisma.module.js';

import { PrismaBookingRepository } from './booking.prisma.repository.js';
import { BookingRepository } from './booking.repository.js';

@Module({
  imports: [PrismaModule],
  providers: [{ provide: BookingRepository, useClass: PrismaBookingRepository }],
  exports: [BookingRepository],
})
export class BookingRepositoryModule {}
