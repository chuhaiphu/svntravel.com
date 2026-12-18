import { HttpException, HttpStatus } from '@nestjs/common';

export class PageNotFoundException extends HttpException {
  constructor() {
    super(
      { error: 'PAGE_NOT_FOUND', message: 'Page not found', statusCode: HttpStatus.NOT_FOUND },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class PageSlugTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'PAGE_SLUG_TAKEN',
        message: 'A page with this slug already exists',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}
