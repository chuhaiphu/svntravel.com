import { HttpException, HttpStatus } from '@nestjs/common';

export class PermissionNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'PERMISSION_NOT_FOUND',
        message: 'Permission not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
