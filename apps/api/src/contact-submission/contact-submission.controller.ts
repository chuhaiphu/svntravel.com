import { Body, Controller, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  createContactSubmissionSchema,
  type CreateContactSubmissionRequest,
  type HttpResponse,
} from '@svntravel/contract';

import { CONTACT_SUBMISSION_THROTTLE } from '#src/_common/constants/throttler.constant.js';
import { ClientIp } from '#src/_common/decorators/client-ip.decorator.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { ContactSubmissionService } from './contact-submission.service.js';

@Controller('contact-submissions')
export class ContactSubmissionController {
  constructor(private readonly contactSubmissionService: ContactSubmissionService) {}

  @Post()
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: CONTACT_SUBMISSION_THROTTLE })
  async createContactSubmission(
    @ClientIp() remoteIp: string,
    @Body({ schema: createContactSubmissionSchema })
    createContactSubmissionRequest: CreateContactSubmissionRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.contactSubmissionService.submit(createContactSubmissionRequest, remoteIp);

    return { statusCode: HttpStatus.CREATED, message: 'Contact submission created' };
  }
}
