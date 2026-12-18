import { HttpException, HttpStatus } from '@nestjs/common';

export class ContactSubmissionNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: 'CONTACT_SUBMISSION_NOT_FOUND',
        message: 'Contact submission not found',
        statusCode: HttpStatus.NOT_FOUND,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
