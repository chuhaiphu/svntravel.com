'use server';

import {
  ACTOR_KIND,
  type ChangePasswordRequest,
  type ConfirmEmailChangeRequest,
  type ForgotPasswordRequest,
  type RequestEmailChangeRequest,
  type ResetPasswordLinkRequest,
  type SignInRequest,
  type SignInTokenResponse,
  type UpdateUserProfileRequest,
} from '@svntravel/contract';
import { refresh } from 'next/cache';
import { cookies, headers } from 'next/headers';

import {
  operatorChangePasswordApiPrivate,
  operatorLogoutApiPrivate,
  operatorSignInApiPrivate,
  operatorUpdateProfileApiPrivate,
} from '@/apis/operator-auth-apis';
import {
  userChangePasswordApiPrivate,
  userConfirmEmailChangeApiPrivate,
  userForgotPasswordApiPublic,
  userLogoutApiPrivate,
  userRequestEmailChangeApiPrivate,
  userResetPasswordApiPublic,
  userSignInApiPrivate,
  userUpdateProfileApiPrivate,
} from '@/apis/user-auth-apis';
import { OPERATOR_HOST } from '@/constants/app-constants';
import {
  ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS,
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_MAX_AGE_SECONDS,
  REFRESH_TOKEN_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from '@/constants/auth-constants';
import type { ActionResponse } from '@/interfaces/_base-interfaces';
import { generateActorKind } from '@/utils/generator/generate-actor-kind';

import { executeApi, readClientIpHeader } from './_base';

async function setSessionCookies(token: SignInTokenResponse): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_TOKEN_COOKIE_NAME, token.accessToken, {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE_SECONDS,
  });
  cookieStore.set(REFRESH_TOKEN_COOKIE_NAME, token.refreshToken, {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE_SECONDS,
  });
}

async function deleteSessionCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: ACCESS_TOKEN_COOKIE_NAME, ...SESSION_COOKIE_OPTIONS });
  cookieStore.delete({ name: REFRESH_TOKEN_COOKIE_NAME, ...SESSION_COOKIE_OPTIONS });
}

export async function signInActionPrivate(input: SignInRequest): Promise<ActionResponse<void>> {
  const clientIpHeader = await readClientIpHeader();
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  const signInApiPrivate =
    actorKind === ACTOR_KIND.OPERATOR ? operatorSignInApiPrivate : userSignInApiPrivate;

  const result = await executeApi(() => signInApiPrivate(input, clientIpHeader));
  if (!result.success) return result;

  await setSessionCookies(result.data.token);
  refresh();
  return { success: true, data: undefined };
}

export async function updateProfileActionPrivate(
  input: UpdateUserProfileRequest,
): Promise<ActionResponse<undefined>> {
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  const updateProfileApiPrivate =
    actorKind === ACTOR_KIND.OPERATOR
      ? operatorUpdateProfileApiPrivate
      : userUpdateProfileApiPrivate;

  const result = await executeApi(() => updateProfileApiPrivate(input));
  if (result.success) refresh();
  return result;
}

export async function logoutActionPrivate(): Promise<ActionResponse<void>> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE_NAME)?.value;
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  const logoutApiPrivate =
    actorKind === ACTOR_KIND.OPERATOR ? operatorLogoutApiPrivate : userLogoutApiPrivate;

  const result = await executeApi(() => logoutApiPrivate({ refreshToken }));
  if (result.success) {
    await deleteSessionCookies();
    refresh();
  }
  return result;
}

export async function forgotPasswordActionPublic(
  input: ForgotPasswordRequest,
): Promise<ActionResponse<void>> {
  const clientIpHeader = await readClientIpHeader();

  return executeApi(() => userForgotPasswordApiPublic(input, clientIpHeader));
}

export async function resetPasswordActionPublic(
  input: ResetPasswordLinkRequest,
): Promise<ActionResponse<void>> {
  return executeApi(() => userResetPasswordApiPublic(input));
}

export async function requestEmailChangeActionPrivate(
  input: RequestEmailChangeRequest,
): Promise<ActionResponse<void>> {
  return executeApi(() => userRequestEmailChangeApiPrivate(input));
}

export async function confirmEmailChangeActionPrivate(
  input: ConfirmEmailChangeRequest,
): Promise<ActionResponse<void>> {
  const result = await executeApi(() => userConfirmEmailChangeApiPrivate(input));
  if (result.success) {
    await deleteSessionCookies();
    refresh();
  }
  return result;
}

export async function changePasswordActionPrivate(
  input: ChangePasswordRequest,
): Promise<ActionResponse<void>> {
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  const changePasswordApiPrivate =
    actorKind === ACTOR_KIND.OPERATOR
      ? operatorChangePasswordApiPrivate
      : userChangePasswordApiPrivate;

  const result = await executeApi(() => changePasswordApiPrivate(input));
  if (result.success) {
    await deleteSessionCookies();
    refresh();
  }
  return result;
}
