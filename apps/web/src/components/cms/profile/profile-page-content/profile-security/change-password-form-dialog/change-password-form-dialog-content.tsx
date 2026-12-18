'use client';

import { changePasswordSchema, type ChangePasswordRequest } from '@svntravel/contract';
import { useId, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './change-password-form-dialog-content.module.css';

export const CHANGE_PASSWORD_FORM_ID = 'change-password-form';

type ChangePasswordFieldName = 'currentPassword' | 'newPassword';

interface ChangePasswordFieldValues {
  currentPassword: string;
  newPassword: string;
}

const validateChangePasswordFields: FormValidator<
  ChangePasswordFieldValues,
  ChangePasswordFieldName,
  ChangePasswordRequest
> = (values) => {
  const result = changePasswordSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<ChangePasswordFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ChangePasswordFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface ChangePasswordFormDialogContentProps {
  formError: string | null;
  onSubmit: (input: ChangePasswordRequest) => void;
}

export function ChangePasswordFormDialogContent({
  formError,
  onSubmit,
}: ChangePasswordFormDialogContentProps) {
  const newPasswordId = useId();
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { currentPassword: '', newPassword: '' },
    validateChangePasswordFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  return (
    <form
      id={CHANGE_PASSWORD_FORM_ID}
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
    >
      <PasswordInput
        label="Current password"
        name="currentPassword"
        autoComplete="current-password"
        value={fieldValues.currentPassword}
        onChange={(event) => setFieldValue('currentPassword', event.target.value)}
        error={fieldErrors.currentPassword}
        required
        classNames={fieldClassNames}
      />

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={newPasswordId}>
            New password
            <RequiredMark />
          </label>
          <Hint ariaLabel="Explain the New password field">At least 8 characters.</Hint>
        </div>
        <PasswordInput
          id={newPasswordId}
          name="newPassword"
          autoComplete="new-password"
          value={fieldValues.newPassword}
          onChange={(event) => setFieldValue('newPassword', event.target.value)}
          error={fieldErrors.newPassword}
          required
          classNames={fieldClassNames}
        />
      </div>

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
