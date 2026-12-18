import { HttpException, HttpStatus } from '@nestjs/common';

export class InvalidCredentialsException extends HttpException {
  constructor() {
    super(
      {
        error: 'AUTH_CREDENTIALS_INVALID',
        message: 'Invalid credentials',
        statusCode: HttpStatus.UNAUTHORIZED,
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class AccountDisabledException extends HttpException {
  constructor() {
    super(
      {
        error: 'ACCOUNT_DISABLED',
        message: 'This account is disabled',
        statusCode: HttpStatus.FORBIDDEN,
      },
      HttpStatus.FORBIDDEN,
    );
  }
}

export class AccessTokenInvalidException extends HttpException {
  constructor(message: string) {
    super(
      { error: 'ACCESS_TOKEN_INVALID', message, statusCode: HttpStatus.UNAUTHORIZED },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class RefreshTokenInvalidException extends HttpException {
  constructor(message: string) {
    super(
      { error: 'REFRESH_TOKEN_INVALID', message, statusCode: HttpStatus.UNAUTHORIZED },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class ResetTokenInvalidException extends HttpException {
  constructor(message: string) {
    super(
      { error: 'RESET_TOKEN_INVALID', message, statusCode: HttpStatus.BAD_REQUEST },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class CurrentPasswordInvalidException extends HttpException {
  constructor(message: string) {
    super(
      { error: 'CURRENT_PASSWORD_INVALID', message, statusCode: HttpStatus.UNAUTHORIZED },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class EmailChangeCodeInvalidException extends HttpException {
  constructor(message: string) {
    super(
      { error: 'EMAIL_CHANGE_CODE_INVALID', message, statusCode: HttpStatus.BAD_REQUEST },
      HttpStatus.BAD_REQUEST,
    );
  }
}
