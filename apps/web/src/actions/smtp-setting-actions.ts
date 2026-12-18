'use server';

import type {
  ReplaceSmtpSettingRequest,
  SmtpSettingResponse,
  SmtpTestResponse,
  TestSmtpSettingRequest,
} from '@svntravel/contract';
import { refresh } from 'next/cache';

import {
  replaceSmtpSettingApiPrivate,
  testSmtpSettingApiPrivate,
} from '@/apis/smtp-setting-apis';
import type { ActionResponse } from '@/interfaces/_base-interfaces';

import { executeApi } from './_base';

export async function replaceSmtpSettingActionPrivate(
  input: ReplaceSmtpSettingRequest,
): Promise<ActionResponse<SmtpSettingResponse>> {
  const result = await executeApi(() => replaceSmtpSettingApiPrivate(input));
  if (result.success) refresh();
  return result;
}

export async function testSmtpSettingActionPrivate(
  input: TestSmtpSettingRequest,
): Promise<ActionResponse<SmtpTestResponse>> {
  return executeApi(() => testSmtpSettingApiPrivate(input));
}
