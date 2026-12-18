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
  type ConfirmEmailChangeRequest,
  confirmEmailChangeSchema,
  type CurrentUserResponse,
  type ForgotPasswordRequest,
  forgotPasswordSchema,
  type HttpResponse,
  type LogoutRequest,
  logoutSchema,
  type RefreshRequest,
  refreshSchema,
  type RefreshTokenResponse,
  type RequestEmailChangeRequest,
  requestEmailChangeSchema,
  type ResetPasswordLinkRequest,
  resetPasswordLinkSchema,
  type SignInRequest,
  signInSchema,
  type UpdateUserProfileRequest,
  updateUserProfileSchema,
  type UserSignInResponse,
} from '@svntravel/contract';
import type { Request as ExpressRequest } from 'express';

import {
  FORGOT_PASSWORD_THROTTLE,
  SIGN_IN_THROTTLE,
} from '#src/_common/constants/throttler.constant.js';
import { RefreshTokenInvalidException } from '#src/_common/exceptions/auth.exception.js';
import { AppThrottlerGuard } from '#src/_common/guards/app-throttler.guard.js';

import { CurrentUserId } from './current-user-id.decorator.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { UserAuthService } from './user-auth.service.js';

@Controller('auth/user')
export class UserAuthController {
  constructor(private readonly userAuthService: UserAuthService) {}

  @Post('local-sign-in')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: SIGN_IN_THROTTLE })
  async signIn(
    @Req() request: ExpressRequest,
    @Body({ schema: signInSchema }) signInRequest: SignInRequest,
  ): Promise<HttpResponse<UserSignInResponse>> {
    const { user, token } = await this.userAuthService.localSignIn(signInRequest, {
      ipAddress: request.ip ?? '',
      userAgent: request.get('user-agent') ?? '',
    });

    return { statusCode: HttpStatus.OK, message: 'Sign-in successful', data: { user, token } };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUser(
    @CurrentUserId() userId: string,
  ): Promise<HttpResponse<CurrentUserResponse>> {
    const currentUser = await this.userAuthService.getCurrentUser(userId);

    return { statusCode: HttpStatus.OK, message: 'Current user retrieved', data: currentUser };
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @CurrentUserId() userId: string,
    @Body({ schema: updateUserProfileSchema })
    updateUserProfileRequest: UpdateUserProfileRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userAuthService.updateProfile(userId, updateUserProfileRequest);

    return { statusCode: HttpStatus.OK, message: 'Profile updated' };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body({ schema: refreshSchema }) refreshRequest: RefreshRequest,
  ): Promise<HttpResponse<RefreshTokenResponse>> {
    const rawRefreshToken = refreshRequest.refreshToken;
    if (!rawRefreshToken) throw new RefreshTokenInvalidException('Refresh token is missing');

    const { accessToken } = await this.userAuthService.refreshAccessToken(rawRefreshToken);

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
    if (rawRefreshToken) await this.userAuthService.revokeSession(rawRefreshToken);

    return { statusCode: HttpStatus.OK, message: 'Signed out' };
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async logoutAll(@CurrentUserId() userId: string): Promise<HttpResponse<undefined>> {
    await this.userAuthService.revokeAllSessions(userId);

    return { statusCode: HttpStatus.OK, message: 'Signed out on every device' };
  }

  @Post('forgot-password-link')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AppThrottlerGuard)
  @Throttle({ default: FORGOT_PASSWORD_THROTTLE })
  async forgotPasswordLink(
    @Body({ schema: forgotPasswordSchema }) forgotPasswordRequest: ForgotPasswordRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userAuthService.forgotPasswordLink(forgotPasswordRequest.email);

    return { statusCode: HttpStatus.OK, message: 'Reset link sent if the account exists' };
  }

  @Post('reset-password-link')
  @HttpCode(HttpStatus.OK)
  async resetPasswordLink(
    @Body({ schema: resetPasswordLinkSchema }) resetPasswordRequest: ResetPasswordLinkRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userAuthService.resetPasswordLink(
      resetPasswordRequest.token,
      resetPasswordRequest.newPassword,
    );

    return { statusCode: HttpStatus.OK, message: 'Password reset' };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUserId() userId: string,
    @Body({ schema: changePasswordSchema }) changePasswordRequest: ChangePasswordRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userAuthService.changePassword(
      userId,
      changePasswordRequest.currentPassword,
      changePasswordRequest.newPassword,
    );

    return { statusCode: HttpStatus.OK, message: 'Password changed' };
  }

  @Post('request-email-change')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async requestEmailChange(
    @CurrentUserId() userId: string,
    @Body({ schema: requestEmailChangeSchema })
    requestEmailChangeRequest: RequestEmailChangeRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userAuthService.requestEmailChange(userId, requestEmailChangeRequest);

    return { statusCode: HttpStatus.OK, message: 'Confirmation code sent to the new address' };
  }

  @Post('confirm-email-change')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async confirmEmailChange(
    @CurrentUserId() userId: string,
    @Body({ schema: confirmEmailChangeSchema })
    confirmEmailChangeRequest: ConfirmEmailChangeRequest,
  ): Promise<HttpResponse<undefined>> {
    await this.userAuthService.confirmEmailChange(userId, confirmEmailChangeRequest);

    return { statusCode: HttpStatus.OK, message: 'Email changed' };
  }
}
