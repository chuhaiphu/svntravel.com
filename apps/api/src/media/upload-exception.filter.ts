import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { Response } from 'express';

import { FileTooLargeException } from '#src/_common/exceptions/storage.exception.js';

@Catch(PayloadTooLargeException)
export class UploadExceptionFilter implements ExceptionFilter {
  catch(exception: PayloadTooLargeException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const fileTooLargeException = new FileTooLargeException();

    response
      .status(fileTooLargeException.getStatus())
      .json(fileTooLargeException.getResponse());
  }
}
