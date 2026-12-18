import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorDetail } from '@svntravel/contract';

export class UserNotFoundException extends HttpException {
  constructor() {
    super(
      { error: 'USER_NOT_FOUND', message: 'User not found', statusCode: HttpStatus.NOT_FOUND },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class UserEmailTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_EMAIL_TAKEN',
        message: 'Email is already in use',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserSelfRoleChangeDeniedException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_SELF_ROLE_CHANGE_DENIED',
        message: 'A user cannot change their own role',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserSelfOwnerRevokeDeniedException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_SELF_OWNER_REVOKE_DENIED',
        message: 'A user cannot turn off Owner on their own role',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserSelfDisableDeniedException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_SELF_DISABLE_DENIED',
        message: 'A user cannot disable their own account',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserSelfPasswordResetDeniedException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_SELF_PASSWORD_RESET_DENIED',
        message: 'A user cannot reset their own password here',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserSelfEmailChangeDeniedException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_SELF_EMAIL_CHANGE_DENIED',
        message: 'A user cannot change their own email here',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserSelfDeleteDeniedException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_SELF_DELETE_DENIED',
        message: 'A user cannot delete their own account',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserRoleNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_ROLE_NOT_FOUND',
        message: 'User role not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class UserRoleHasUsersException extends HttpException {
  constructor(errorDetail: ErrorDetail) {
    super(
      {
        error: 'USER_ROLE_HAS_USERS',
        message: 'User role is still held by users',
        statusCode: HttpStatus.CONFLICT,
        errorDetail,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserRolePermissionReadRequiredException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_ROLE_PERMISSION_READ_REQUIRED',
        message: 'A permission requires the read permissions it depends on',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class UserRoleNameTakenException extends HttpException {
  constructor() {
    super(
      {
        error: 'USER_ROLE_NAME_TAKEN',
        message: 'User role name is already used',
        statusCode: HttpStatus.CONFLICT,
      },
      HttpStatus.CONFLICT,
    );
  }
}
