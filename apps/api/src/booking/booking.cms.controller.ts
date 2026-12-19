import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  bookingFilterSchema,
  updateBookingSchema,
  type BookingFilterRequest,
  type BookingResponse,
  type HttpResponse,
  type PaginatedResponse,
  type UpdateBookingRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { BookingService } from './booking.service.js';

@Controller('cms/bookings')
export class BookingCmsController {
  constructor(private readonly bookingService: BookingService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getBookings(
    @CurrentActor() actor: Actor,
    @Query({ schema: bookingFilterSchema }) bookingFilterRequest: BookingFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<BookingResponse>>> {
    const bookingPage = await this.bookingService.findAll(actor, bookingFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Bookings retrieved', data: bookingPage };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getBooking(
    @Param('id') bookingId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<BookingResponse>> {
    const booking = await this.bookingService.findOne(bookingId, actor);

    return { statusCode: HttpStatus.OK, message: 'Booking retrieved', data: booking };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateBooking(
    @Param('id') bookingId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateBookingSchema }) updateBookingRequest: UpdateBookingRequest,
  ): Promise<HttpResponse<BookingResponse>> {
    const booking = await this.bookingService.update(bookingId, actor, updateBookingRequest);

    return { statusCode: HttpStatus.OK, message: 'Booking updated', data: booking };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteBooking(
    @Param('id') bookingId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.bookingService.remove(bookingId, actor);

    return { statusCode: HttpStatus.OK, message: 'Booking deleted' };
  }
}
