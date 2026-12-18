import type {
  ChangePasswordRequest,
  LogoutRequest,
  OperatorSignInResponse,
  SignInRequest,
  UpdateOperatorProfileRequest,
} from '@svntravel/contract';

import { apiPrivate } from './_base';

export async function operatorSignInApiPrivate(
  input: SignInRequest,
  clientIpHeader: Record<string, string>,
) {
  return apiPrivate<OperatorSignInResponse>('/auth/operator/local-sign-in', {
    method: 'POST',
    body: JSON.stringify(input),
    headers: clientIpHeader,
  });
}

export async function operatorUpdateProfileApiPrivate(input: UpdateOperatorProfileRequest) {
  return apiPrivate<undefined>('/auth/operator/me', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function operatorLogoutApiPrivate(input: LogoutRequest) {
  return apiPrivate<void>('/auth/operator/logout', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function operatorChangePasswordApiPrivate(input: ChangePasswordRequest) {
  return apiPrivate<void>('/auth/operator/change-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
