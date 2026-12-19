import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  customTourRequestFilterSchema,
  updateCustomTourRequestSchema,
  type CustomTourRequestFilterRequest,
  type CustomTourRequestResponse,
  type HttpResponse,
  type PaginatedResponse,
  type UpdateCustomTourRequestRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { CustomTourRequestService } from './custom-tour-request.service.js';

@Controller('cms/custom-tour-requests')
export class CustomTourRequestCmsController {
  constructor(private readonly customTourRequestService: CustomTourRequestService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getCustomTourRequests(
    @CurrentActor() actor: Actor,
    @Query({ schema: customTourRequestFilterSchema })
    customTourRequestFilterRequest: CustomTourRequestFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<CustomTourRequestResponse>>> {
    const customTourRequestPage = await this.customTourRequestService.findAll(
      actor,
      customTourRequestFilterRequest,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Custom tour requests retrieved',
      data: customTourRequestPage,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getCustomTourRequest(
    @Param('id') customTourRequestId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<CustomTourRequestResponse>> {
    const customTourRequest = await this.customTourRequestService.findOne(
      customTourRequestId,
      actor,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Custom tour request retrieved',
      data: customTourRequest,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateCustomTourRequest(
    @Param('id') customTourRequestId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateCustomTourRequestSchema })
    updateCustomTourRequestRequest: UpdateCustomTourRequestRequest,
  ): Promise<HttpResponse<CustomTourRequestResponse>> {
    const customTourRequest = await this.customTourRequestService.update(
      customTourRequestId,
      actor,
      updateCustomTourRequestRequest,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Custom tour request updated',
      data: customTourRequest,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteCustomTourRequest(
    @Param('id') customTourRequestId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.customTourRequestService.remove(customTourRequestId, actor);

    return { statusCode: HttpStatus.OK, message: 'Custom tour request deleted' };
  }
}
