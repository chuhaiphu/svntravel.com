import { HttpException, HttpStatus } from '@nestjs/common';

export class CaptchaRejectedException extends HttpException {
  constructor() {
    super(
      {
        error: 'CAPTCHA_REJECTED',
        message: 'Captcha verification failed',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
