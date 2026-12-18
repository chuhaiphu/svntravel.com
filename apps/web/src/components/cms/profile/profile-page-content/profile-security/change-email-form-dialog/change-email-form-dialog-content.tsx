'use client';

import {
  type ConfirmEmailChangeRequest,
  type RequestEmailChangeRequest,
  confirmEmailChangeSchema,
  requestEmailChangeSchema,
} from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './change-email-form-dialog-content.module.css';

export const CHANGE_EMAIL_REQUEST_FORM_ID = 'change-email-request-form';
export const CHANGE_EMAIL_CONFIRM_FORM_ID = 'change-email-confirm-form';

type RequestFieldName = 'email' | 'currentPassword';

interface RequestFieldValues {
  email: string;
  currentPassword: string;
}

const validateRequestFields: FormValidator<
  RequestFieldValues,
  RequestFieldName,
  RequestEmailChangeRequest
> = (values) => {
  const result = requestEmailChangeSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<RequestFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as RequestFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

const validateConfirmFields: FormValidator<
  { code: string },
  'code',
  ConfirmEmailChangeRequest
> = (values) => {
  const result = confirmEmailChangeSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<'code'> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as 'code';
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface ChangeEmailFormDialogContentProps {
  step: 'request' | 'confirm';
  pendingEmail: string;
  formError: string | null;
  onRequestSubmit: (input: RequestEmailChangeRequest) => void;
  onConfirmSubmit: (input: ConfirmEmailChangeRequest) => void;
}

export function ChangeEmailFormDialogContent({
  step,
  pendingEmail,
  formError,
  onRequestSubmit,
  onConfirmSubmit,
}: ChangeEmailFormDialogContentProps) {
  const requestFields = useForm({ email: '', currentPassword: '' }, validateRequestFields);
  const confirmFields = useForm({ code: '' }, validateConfirmFields);

  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  function handleRequestSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = requestFields.validateAll();
    if (values) onRequestSubmit(values);
  }

  function handleConfirmSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = confirmFields.validateAll();
    if (values) onConfirmSubmit(values);
  }

  if (step === 'confirm')
    return (
      <form
        id={CHANGE_EMAIL_CONFIRM_FORM_ID}
        className={styles.form}
        onSubmit={handleConfirmSubmit}
        noValidate
      >
        <p className={styles.hint}>
          Enter the 6-digit code we sent to <strong>{pendingEmail}</strong>. The code expires in
          10 minutes.
        </p>

        <TextInput
          label="Confirmation code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={confirmFields.fieldValues.code}
          onChange={(event) => confirmFields.setFieldValue('code', event.target.value)}
          error={confirmFields.fieldErrors.code}
          required
          classNames={fieldClassNames}
        />

        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}
      </form>
    );

  return (
    <form
      id={CHANGE_EMAIL_REQUEST_FORM_ID}
      className={styles.form}
      onSubmit={handleRequestSubmit}
      noValidate
    >
      <p className={styles.hint}>
        We send a code to the new address and a notice to the current one. You can still sign in
        with the current address until you confirm.
      </p>

      <TextInput
        label="New email"
        type="email"
        name="email"
        autoComplete="email"
        value={requestFields.fieldValues.email}
        onChange={(event) => requestFields.setFieldValue('email', event.target.value)}
        error={requestFields.fieldErrors.email}
        required
        classNames={fieldClassNames}
      />

      <PasswordInput
        label="Current password"
        name="current-password"
        autoComplete="current-password"
        value={requestFields.fieldValues.currentPassword}
        onChange={(event) => requestFields.setFieldValue('currentPassword', event.target.value)}
        error={requestFields.fieldErrors.currentPassword}
        required
        classNames={fieldClassNames}
      />

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
