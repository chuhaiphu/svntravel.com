import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

const isRequestBodyTooLarge = (exception: unknown): boolean =>
  exception instanceof Error && 'type' in exception && exception.type === 'entity.too.large';

@Injectable()
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: HttpStatus;
    let responseBody: string | object;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      responseBody = exception.getResponse();
    } else if (isRequestBodyTooLarge(exception)) {
      const payloadTooLargeException = new PayloadTooLargeException();
      status = payloadTooLargeException.getStatus();
      responseBody = payloadTooLargeException.getResponse();
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      responseBody = {
        error: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
        statusCode: status,
      };

      this.logger.error(
        String(exception),
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    this.logger.warn(
      `${status} ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : undefined,
      exception instanceof HttpException ? exception.getResponse() : undefined,
      exception instanceof HttpException ? exception.getStatus() : undefined,
    );

    response.status(status).json(responseBody);
  }
}
