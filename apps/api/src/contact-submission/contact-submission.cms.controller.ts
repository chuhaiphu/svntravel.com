import { Controller, Delete, Get, HttpStatus, Param, Query, UseGuards } from '@nestjs/common';
import {
  contactSubmissionFilterSchema,
  type ContactSubmissionFilterRequest,
  type ContactSubmissionResponse,
  type HttpResponse,
  type PaginatedResponse,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { ContactSubmissionService } from './contact-submission.service.js';

@Controller('cms/contact-submissions')
export class ContactSubmissionCmsController {
  constructor(private readonly contactSubmissionService: ContactSubmissionService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getContactSubmissions(
    @CurrentActor() actor: Actor,
    @Query({ schema: contactSubmissionFilterSchema })
    contactSubmissionFilterRequest: ContactSubmissionFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<ContactSubmissionResponse>>> {
    const contactSubmissionPage = await this.contactSubmissionService.findAll(
      actor,
      contactSubmissionFilterRequest,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Contact submissions retrieved',
      data: contactSubmissionPage,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getContactSubmission(
    @Param('id') contactSubmissionId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<ContactSubmissionResponse>> {
    const contactSubmission = await this.contactSubmissionService.findOne(
      contactSubmissionId,
      actor,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Contact submission retrieved',
      data: contactSubmission,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteContactSubmission(
    @Param('id') contactSubmissionId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.contactSubmissionService.remove(contactSubmissionId, actor);

    return { statusCode: HttpStatus.OK, message: 'Contact submission deleted' };
  }
}
