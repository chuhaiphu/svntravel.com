import { Body, Controller, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  createCustomTourRequestSchema,
  type CreateCustomTourRequestRequest,
  type HttpResponse,
} from '@svntravel/contract';

import { CUSTOM_TOUR_REQUEST_THROTTLE } from '#src/_common/constants/throttler.constant.js';
import { ClientIp } from '#src/_common/decorators/client-ip.decorator.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { CustomTourRequestService } from './custom-tour-request.service.js';

@Controller('custom-tour-requests')
export class CustomTourRequestController {
  constructor(private readonly customTourRequestService: CustomTourRequestService) {}

  @Post()
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: CUSTOM_TOUR_REQUEST_THROTTLE })
  async createCustomTourRequest(
    @ClientIp() remoteIp: string,
    @Body({ schema: createCustomTourRequestSchema })
    createCustomTourRequestRequest: CreateCustomTourRequestRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.customTourRequestService.submit(createCustomTourRequestRequest, remoteIp);

    return { statusCode: HttpStatus.CREATED, message: 'Custom tour request created' };
  }
}
