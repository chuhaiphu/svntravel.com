import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  type ChangePasswordRequest,
  changePasswordSchema,
  type CurrentOperatorResponse,
  type HttpResponse,
  type LogoutRequest,
  logoutSchema,
  type OperatorSignInResponse,
  type RefreshRequest,
  refreshSchema,
  type RefreshTokenResponse,
  type SignInRequest,
  signInSchema,
  type UpdateOperatorProfileRequest,
  updateOperatorProfileSchema,
} from '@svntravel/contract';
import type { Request as ExpressRequest } from 'express';

import { SIGN_IN_THROTTLE } from '#src/_common/constants/throttler.constant.js';
import { RefreshTokenInvalidException } from '#src/_common/exceptions/auth.exception.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { CurrentOperatorId } from './current-operator-id.decorator.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { OperatorAuthService } from './operator-auth.service.js';

@Controller('auth/operator')
export class OperatorAuthController {
  constructor(private readonly operatorAuthService: OperatorAuthService) {}

  @Post('local-sign-in')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: SIGN_IN_THROTTLE })
  async signIn(
    @Req() request: ExpressRequest,
    @Body({ schema: signInSchema }) signInRequest: SignInRequest,
  ): Promise<HttpResponse<OperatorSignInResponse>> {
    const { token } = await this.operatorAuthService.localSignIn(signInRequest, {
      ipAddress: request.ip ?? '',
      userAgent: request.get('user-agent') ?? '',
    });

    return { statusCode: HttpStatus.OK, message: 'Sign-in successful', data: { token } };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentOperator(
    @CurrentOperatorId() operatorId: string,
  ): Promise<HttpResponse<CurrentOperatorResponse>> {
    const currentOperator = await this.operatorAuthService.getCurrentOperator(operatorId);

    return {
      statusCode: HttpStatus.OK,
      message: 'Current operator retrieved',
      data: currentOperator,
    };
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @CurrentOperatorId() operatorId: string,
    @Body({ schema: updateOperatorProfileSchema })
    updateOperatorProfileRequest: UpdateOperatorProfileRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.operatorAuthService.updateProfile(operatorId, updateOperatorProfileRequest);

    return { statusCode: HttpStatus.OK, message: 'Profile updated' };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body({ schema: refreshSchema }) refreshRequest: RefreshRequest,
  ): Promise<HttpResponse<RefreshTokenResponse>> {
    const rawRefreshToken = refreshRequest.refreshToken;
    if (!rawRefreshToken) throw new RefreshTokenInvalidException('Refresh token is missing');

    const { accessToken } = await this.operatorAuthService.refreshAccessToken(rawRefreshToken);

    return {
      statusCode: HttpStatus.OK,
      message: 'Access token refreshed',
      data: { accessToken },
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Body({ schema: logoutSchema }) logoutRequest: LogoutRequest,
  ): Promise<HttpResponse<undefined>> {
    const rawRefreshToken = logoutRequest.refreshToken;
    if (rawRefreshToken) await this.operatorAuthService.revokeSession(rawRefreshToken);

    return { statusCode: HttpStatus.OK, message: 'Signed out' };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentOperatorId() operatorId: string,
    @Body({ schema: changePasswordSchema }) changePasswordRequest: ChangePasswordRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.operatorAuthService.changePassword(
      operatorId,
      changePasswordRequest.currentPassword,
      changePasswordRequest.newPassword,
    );

    return { statusCode: HttpStatus.OK, message: 'Password changed' };
  }
}
