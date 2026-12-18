import type {
  ChangePasswordRequest,
  ConfirmEmailChangeRequest,
  ForgotPasswordRequest,
  LogoutRequest,
  RequestEmailChangeRequest,
  ResetPasswordLinkRequest,
  SignInRequest,
  UpdateUserProfileRequest,
  UserSignInResponse,
} from '@svntravel/contract';

import { apiPrivate, apiPublic } from './_base';

export async function userSignInApiPrivate(
  input: SignInRequest,
  clientIpHeader: Record<string, string>,
) {
  return apiPrivate<UserSignInResponse>('/auth/user/local-sign-in', {
    method: 'POST',
    body: JSON.stringify(input),
    headers: clientIpHeader,
  });
}

export async function userUpdateProfileApiPrivate(input: UpdateUserProfileRequest) {
  return apiPrivate<undefined>('/auth/user/me', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function userLogoutApiPrivate(input: LogoutRequest) {
  return apiPrivate<void>('/auth/user/logout', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function userForgotPasswordApiPublic(
  input: ForgotPasswordRequest,
  clientIpHeader: Record<string, string>,
) {
  return apiPublic<void>('/auth/user/forgot-password-link', {
    method: 'POST',
    body: JSON.stringify(input),
    headers: clientIpHeader,
  });
}

export async function userResetPasswordApiPublic(input: ResetPasswordLinkRequest) {
  return apiPublic<void>('/auth/user/reset-password-link', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function userRequestEmailChangeApiPrivate(input: RequestEmailChangeRequest) {
  return apiPrivate<void>('/auth/user/request-email-change', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function userConfirmEmailChangeApiPrivate(input: ConfirmEmailChangeRequest) {
  return apiPrivate<void>('/auth/user/confirm-email-change', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function userChangePasswordApiPrivate(input: ChangePasswordRequest) {
  return apiPrivate<void>('/auth/user/change-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
