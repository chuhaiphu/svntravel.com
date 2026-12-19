import { Body, Controller, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  createBookingSchema,
  type CreateBookingRequest,
  type HttpResponse,
} from '@svntravel/contract';

import { BOOKING_THROTTLE } from '#src/_common/constants/throttler.constant.js';
import { ClientIp } from '#src/_common/decorators/client-ip.decorator.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { BookingService } from './booking.service.js';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: BOOKING_THROTTLE })
  async createBooking(
    @ClientIp() remoteIp: string,
    @Body({ schema: createBookingSchema }) createBookingRequest: CreateBookingRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.bookingService.submit(createBookingRequest, remoteIp);

    return { statusCode: HttpStatus.CREATED, message: 'Booking created' };
  }
}
