import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  replaceSmtpSettingSchema,
  testSmtpSettingSchema,
  type HttpResponse,
  type ReplaceSmtpSettingRequest,
  type SmtpSettingResponse,
  type SmtpTestResponse,
  type TestSmtpSettingRequest,
} from '@svntravel/contract';

import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { SmtpSettingService } from './smtp-setting.service.js';

@Controller('cms/smtp-settings')
export class SmtpSettingCmsController {
  constructor(private readonly smtpSettingService: SmtpSettingService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getSmtpSetting(
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<SmtpSettingResponse | null>> {
    const smtpSetting = await this.smtpSettingService.find(actor);

    return { statusCode: HttpStatus.OK, message: 'SMTP settings retrieved', data: smtpSetting };
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  async replaceSmtpSetting(
    @CurrentActor() actor: Actor,
    @Body({ schema: replaceSmtpSettingSchema })
    replaceSmtpSettingRequest: ReplaceSmtpSettingRequest,
  ): Promise<HttpResponse<SmtpSettingResponse>> {
    const smtpSetting = await this.smtpSettingService.replace(actor, replaceSmtpSettingRequest);

    return { statusCode: HttpStatus.OK, message: 'SMTP settings replaced', data: smtpSetting };
  }

  @Post('test')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async sendSmtpTest(
    @CurrentActor() actor: Actor,
    @Body({ schema: testSmtpSettingSchema }) testSmtpSettingRequest: TestSmtpSettingRequest,
  ): Promise<HttpResponse<SmtpTestResponse>> {
    const smtpTest = await this.smtpSettingService.sendTest(
      actor,
      testSmtpSettingRequest.email,
    );

    return { statusCode: HttpStatus.OK, message: 'SMTP test attempted', data: smtpTest };
  }
}
