import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorDetail } from '@svntravel/contract';

export class MediaNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'MEDIA_NOT_FOUND',
        message: 'Media not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class MediaInUseException extends HttpException {
  constructor(errorDetail: ErrorDetail) {
    super(
      {
        error: 'MEDIA_IN_USE',
        message: 'Media is still in use',
        statusCode: HttpStatus.CONFLICT,
        errorDetail,
      },
      HttpStatus.CONFLICT,
    );
  }
}
