import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomTourRequestNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'CUSTOM_TOUR_REQUEST_NOT_FOUND',
        message: 'Custom tour request not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class CustomTourRequestDepartureDateTooEarlyException extends HttpException {
  constructor() {
    super(
      {
        error: 'CUSTOM_TOUR_REQUEST_DEPARTURE_DATE_TOO_EARLY',
        message: 'Departure date must be tomorrow or later',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
