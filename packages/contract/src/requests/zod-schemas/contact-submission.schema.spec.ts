import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  contactSubmissionFilterSchema,
  createContactSubmissionSchema,
} from './contact-submission.schema.js';

const CREATE_CONTACT_SUBMISSION_INPUT = {
  name: 'Nguyễn Thị Mai',
  email: 'mai@gmail.com',
  phone: '0909123456',
};

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

const firstIssuePath = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? [] : result.error.issues[0].path;

describe('createContactSubmissionSchema', () => {
  it.each([
    ['name', '  ', 'Enter your full name'],
    ['email', 'mai@', 'Enter an email address in the correct format'],
    ['phone', '  ', 'Enter your phone number'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = createContactSubmissionSchema.safeParse({
      ...CREATE_CONTACT_SUBMISSION_INPUT,
      [field]: value,
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it.each(['0909 123 456', '+1 415 555 0100'])('keeps the phone %p as typed', (phone) => {
    const result = createContactSubmissionSchema.safeParse({
      ...CREATE_CONTACT_SUBMISSION_INPUT,
      phone,
    });

    expect(result.success && result.data.phone).toBe(phone);
  });

  it('accepts a submission with no message', () => {
    const result = createContactSubmissionSchema.safeParse({
      ...CREATE_CONTACT_SUBMISSION_INPUT,
      message: null,
    });

    expect(result.success).toBe(true);
  });

  it('rejects a captcha token longer than 2048 characters', () => {
    const result = createContactSubmissionSchema.safeParse({
      ...CREATE_CONTACT_SUBMISSION_INPUT,
      captchaToken: 'x'.repeat(2049),
    });

    expect(firstIssuePath(result)).toEqual(['captchaToken']);
  });
});

describe('contactSubmissionFilterSchema', () => {
  it.each(['name', 'createdAt'])('sorts by %p', (sortBy) => {
    expect(contactSubmissionFilterSchema.safeParse({ sortBy }).success).toBe(true);
  });

  it('rejects a sort field outside the list', () => {
    expect(contactSubmissionFilterSchema.safeParse({ sortBy: 'email' }).success).toBe(false);
  });

  it('asks for the end of a created-at range sent with only a start', () => {
    const result = contactSubmissionFilterSchema.safeParse({
      createdAtFrom: '2026-10-01T00:00:00.000Z',
    });

    expect(firstIssuePath(result)).toEqual(['createdAtTo']);
  });
});
