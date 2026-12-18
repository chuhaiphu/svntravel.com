import type {
  ReplaceSmtpSettingRequest,
  SmtpSettingResponse,
  SmtpTestResponse,
  TestSmtpSettingRequest,
} from '@svntravel/contract';

import { apiPrivate } from './_base';

export async function getSmtpSettingApiPrivate() {
  return apiPrivate<SmtpSettingResponse | null>('/cms/smtp-settings', {
    method: 'GET',
  });
}

export async function replaceSmtpSettingApiPrivate(input: ReplaceSmtpSettingRequest) {
  return apiPrivate<SmtpSettingResponse>('/cms/smtp-settings', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function testSmtpSettingApiPrivate(input: TestSmtpSettingRequest) {
  return apiPrivate<SmtpTestResponse>('/cms/smtp-settings/test', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
