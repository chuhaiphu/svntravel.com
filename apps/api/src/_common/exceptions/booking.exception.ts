import { HttpException, HttpStatus } from '@nestjs/common';

export class BookingNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'BOOKING_NOT_FOUND',
        message: 'Booking not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class BookingDepartureDateTooEarlyException extends HttpException {
  constructor() {
    super(
      {
        error: 'BOOKING_DEPARTURE_DATE_TOO_EARLY',
        message: 'Departure date must be tomorrow or later',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class BookingChildrenNotAllowedException extends HttpException {
  constructor() {
    super(
      {
        error: 'BOOKING_CHILDREN_NOT_ALLOWED',
        message: 'A tour with no child price can only be booked for adults',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}
