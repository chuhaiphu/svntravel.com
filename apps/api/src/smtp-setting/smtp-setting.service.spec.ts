import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND, MAIL_DELIVERY_FAILURE_REASON } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { generateSecretPlaintext } from '#src/_common/utils/generator/string-generator/generate-secret-plaintext.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { SendOutcome } from '#src/notifier/notifier.interface.js';
import type { NotifierService } from '#src/notifier/notifier.service.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import type { SmtpSettingPayload } from './repositories/smtp-setting.payload.js';
import type { SmtpSettingRepository } from './repositories/smtp-setting.repository.js';
import type { SmtpSettingRecordInput } from './smtp-setting.interface.js';
import { SmtpSettingService } from './smtp-setting.service.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const PASSWORD_ENCRYPTION_KEY = Buffer.alloc(32, 7);

const SMTP_SETTING: SmtpSettingPayload = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  username: 'contact@svntravel.com',
  hasPassword: true,
  fromName: 'SVN Travel',
  fromEmail: 'contact@svntravel.com',
  receiveEmail: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const REPLACE_SMTP_SETTING_REQUEST = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  username: 'contact@svntravel.com',
  fromName: 'SVN Travel',
  fromEmail: 'contact@svntravel.com',
  receiveEmail: null,
};

function createService(sendOutcome: SendOutcome = { delivered: true }) {
  const replaceInputList: SmtpSettingRecordInput[] = [];
  const testEmailList: string[] = [];

  const smtpSettingRepository = {
    findDetail: () => Promise.resolve(SMTP_SETTING),
    replace: (smtpSettingRecordInput: SmtpSettingRecordInput) => {
      replaceInputList.push(smtpSettingRecordInput);
      return Promise.resolve(SMTP_SETTING);
    },
  } as unknown as SmtpSettingRepository;

  const notifierService = {
    sendSmtpTest: (email: string) => {
      testEmailList.push(email);
      return Promise.resolve(sendOutcome);
    },
  } as unknown as NotifierService;

  const smtpSettingService = new SmtpSettingService(
    smtpSettingRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    notifierService,
    { passwordEncryptionKey: PASSWORD_ENCRYPTION_KEY },
  );

  return { smtpSettingService, replaceInputList, testEmailList };
}

describe('SmtpSettingService.find', () => {
  it('returns the stored setting', async () => {
    const { smtpSettingService } = createService();

    await expect(smtpSettingService.find(ACTOR)).resolves.toEqual(SMTP_SETTING);
  });
});

describe('SmtpSettingService.replace', () => {
  it('stores the password encrypted with the configured key, never as sent', async () => {
    const { smtpSettingService, replaceInputList } = createService();

    await smtpSettingService.replace(ACTOR, {
      ...REPLACE_SMTP_SETTING_REQUEST,
      password: 'Mailer@2026',
    });

    const [{ passwordCiphertext, ...plainField }] = replaceInputList;
    expect(plainField).toEqual(REPLACE_SMTP_SETTING_REQUEST);
    expect(passwordCiphertext).not.toBe('Mailer@2026');
    expect(generateSecretPlaintext(passwordCiphertext!, PASSWORD_ENCRYPTION_KEY)).toBe(
      'Mailer@2026',
    );
  });

  it('writes no password when the body sends none, so the stored one stays', async () => {
    const { smtpSettingService, replaceInputList } = createService();

    await smtpSettingService.replace(ACTOR, REPLACE_SMTP_SETTING_REQUEST);

    expect(replaceInputList).toEqual([REPLACE_SMTP_SETTING_REQUEST]);
  });
});

describe('SmtpSettingService.sendTest', () => {
  it('reports a delivered test mail', async () => {
    const { smtpSettingService, testEmailList } = createService();

    await expect(smtpSettingService.sendTest(ACTOR, 'mai@gmail.com')).resolves.toEqual({
      delivered: true,
      reason: null,
    });
    expect(testEmailList).toEqual(['mai@gmail.com']);
  });

  it('reports why a test mail was not delivered', async () => {
    const { smtpSettingService } = createService({
      delivered: false,
      reason: MAIL_DELIVERY_FAILURE_REASON.SENDER_FAULT,
    });

    await expect(smtpSettingService.sendTest(ACTOR, 'mai@gmail.com')).resolves.toEqual({
      delivered: false,
      reason: MAIL_DELIVERY_FAILURE_REASON.SENDER_FAULT,
    });
  });
});
