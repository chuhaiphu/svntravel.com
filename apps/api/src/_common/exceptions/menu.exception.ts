import { HttpException, HttpStatus } from '@nestjs/common';

export class MenuNotFoundException extends HttpException {
  constructor() {
    super(
      { error: 'MENU_NOT_FOUND', message: 'Menu not found', statusCode: HttpStatus.NOT_FOUND },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class MenuCycleException extends HttpException {
  constructor() {
    super(
      {
        error: 'MENU_CYCLE',
        message: 'A menu cannot be moved under its own descendant',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
