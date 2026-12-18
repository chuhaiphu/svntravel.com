import { HttpException, HttpStatus } from '@nestjs/common';

export class FileRequiredException extends HttpException {
  constructor() {
    super(
      {
        error: 'FILE_REQUIRED',
        message: 'A file is required',
        statusCode: HttpStatus.BAD_REQUEST,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class FileTooLargeException extends HttpException {
  constructor() {
    super(
      {
        error: 'FILE_TOO_LARGE',
        message: 'File exceeds the maximum allowed size',
        statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
      },
      HttpStatus.PAYLOAD_TOO_LARGE,
    );
  }
}

export class FileTypeInvalidException extends HttpException {
  constructor() {
    super(
      {
        error: 'FILE_TYPE_INVALID',
        message: 'File type is not allowed',
        statusCode: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      },
      HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    );
  }
}

export class UploadFailedException extends HttpException {
  constructor() {
    super(
      {
        error: 'UPLOAD_FAILED',
        message: 'Failed to store the uploaded file',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export class StorageDriverNotIntegratedException extends HttpException {
  constructor() {
    super(
      {
        error: 'STORAGE_DRIVER_NOT_INTEGRATED',
        message: 'The selected storage driver has no backend behind it',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
