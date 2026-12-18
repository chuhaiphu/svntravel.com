import { describe, expect, it } from '@jest/globals';
import { ACTOR_KIND, PAGE_SIZE_DEFAULT } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { CaptchaRejectedException } from '#src/_common/exceptions/captcha.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { CaptchaVerifyInput } from '#src/captcha/captcha.interface.js';
import type { CaptchaService } from '#src/captcha/captcha.service.js';
import type { NotifierService } from '#src/notifier/notifier.service.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { ContactSubmissionService } from './contact-submission.service.js';
import type { ContactSubmissionPayload } from './repositories/contact-submission.payload.js';
import type { ContactSubmissionRepository } from './repositories/contact-submission.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const REMOTE_IP = '203.0.113.7';

const CONTACT_SUBMISSION: ContactSubmissionPayload = {
  id: 'contact-uuid',
  name: 'Nguyễn Thị Mai',
  email: 'mai@gmail.com',
  phone: '0909 123 456',
  message: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

function createService(isHuman: boolean) {
  const captchaInputList: CaptchaVerifyInput[] = [];
  const createdNameList: string[] = [];
  const notifiedEmailList: string[] = [];
  const removedIdList: string[] = [];

  const contactSubmissionRepository = {
    create: (contactSubmissionInput: Omit<ContactSubmissionPayload, 'id' | 'createdAt'>) => {
      createdNameList.push(contactSubmissionInput.name);
      return Promise.resolve({ ...CONTACT_SUBMISSION, ...contactSubmissionInput });
    },
    count: () => Promise.resolve(1),
    findAll: () => Promise.resolve([CONTACT_SUBMISSION]),
    findDetail: (contactSubmissionId: string) =>
      Promise.resolve(
        contactSubmissionId === CONTACT_SUBMISSION.id ? CONTACT_SUBMISSION : null,
      ),
    remove: (contactSubmissionId: string) => {
      removedIdList.push(contactSubmissionId);
      return Promise.resolve();
    },
  } as unknown as ContactSubmissionRepository;

  const captchaService = {
    verifyToken: (captchaVerifyInput: CaptchaVerifyInput) => {
      captchaInputList.push(captchaVerifyInput);
      return Promise.resolve(isHuman);
    },
  } as unknown as CaptchaService;

  const notifierService = {
    sendContactNotification: (contact: { email: string }) => {
      notifiedEmailList.push(contact.email);
    },
  } as unknown as NotifierService;

  const contactSubmissionService = new ContactSubmissionService(
    contactSubmissionRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    captchaService,
    notifierService,
  );

  return {
    contactSubmissionService,
    captchaInputList,
    createdNameList,
    notifiedEmailList,
    removedIdList,
  };
}

describe('ContactSubmissionService.submit', () => {
  it('checks the captcha, stores the contact and notifies the staff', async () => {
    const { contactSubmissionService, captchaInputList, createdNameList, notifiedEmailList } =
      createService(true);

    await contactSubmissionService.submit(
      {
        name: 'Nguyễn Thị Mai',
        email: 'mai@gmail.com',
        phone: '0909 123 456',
        captchaToken: 'captcha-token',
      },
      REMOTE_IP,
    );

    expect(captchaInputList).toEqual([
      { token: 'captcha-token', action: 'contact_form_submit', remoteIp: REMOTE_IP },
    ]);
    expect(createdNameList).toEqual(['Nguyễn Thị Mai']);
    expect(notifiedEmailList).toEqual(['mai@gmail.com']);
  });

  it('answers CAPTCHA_REJECTED when the captcha refuses, and stores nothing', async () => {
    const { contactSubmissionService, createdNameList, notifiedEmailList } =
      createService(false);

    await expect(
      contactSubmissionService.submit(
        { name: 'Nguyễn Thị Mai', email: 'mai@gmail.com', phone: '0909 123 456' },
        REMOTE_IP,
      ),
    ).rejects.toBeInstanceOf(CaptchaRejectedException);
    expect(createdNameList).toEqual([]);
    expect(notifiedEmailList).toEqual([]);
  });
});

describe('ContactSubmissionService.findAll', () => {
  it('returns the contacts and the page count', async () => {
    const { contactSubmissionService } = createService(true);

    await expect(contactSubmissionService.findAll(ACTOR, {})).resolves.toEqual({
      items: [CONTACT_SUBMISSION],
      meta: { page: 1, limit: PAGE_SIZE_DEFAULT, total: 1, totalPages: 1 },
    });
  });
});

describe('ContactSubmissionService.findOne', () => {
  it('returns the contact', async () => {
    const { contactSubmissionService } = createService(true);

    await expect(
      contactSubmissionService.findOne(CONTACT_SUBMISSION.id, ACTOR),
    ).resolves.toEqual(CONTACT_SUBMISSION);
  });
});

describe('ContactSubmissionService.remove', () => {
  it('removes the contact', async () => {
    const { contactSubmissionService, removedIdList } = createService(true);

    await contactSubmissionService.remove(CONTACT_SUBMISSION.id, ACTOR);

    expect(removedIdList).toEqual([CONTACT_SUBMISSION.id]);
  });
});
