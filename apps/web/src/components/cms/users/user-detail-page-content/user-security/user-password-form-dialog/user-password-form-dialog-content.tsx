'use client';

import { resetUserPasswordSchema, type ResetUserPasswordRequest } from '@svntravel/contract';
import { useId, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './user-password-form-dialog-content.module.css';

export const USER_PASSWORD_FORM_ID = 'user-password-form';

type UserPasswordFieldName = 'newPassword' | 'currentPassword';

interface UserPasswordFieldValues {
  newPassword: string;
  currentPassword: string;
}

const validateUserPasswordFields: FormValidator<
  UserPasswordFieldValues,
  UserPasswordFieldName,
  ResetUserPasswordRequest
> = (values) => {
  const result = resetUserPasswordSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<UserPasswordFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as UserPasswordFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface UserPasswordFormDialogContentProps {
  formError: string | null;
  onSubmit: (input: ResetUserPasswordRequest) => void;
}

export function UserPasswordFormDialogContent({
  formError,
  onSubmit,
}: UserPasswordFormDialogContentProps) {
  const newPasswordId = useId();
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { newPassword: '', currentPassword: '' },
    validateUserPasswordFields,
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
    <form id={USER_PASSWORD_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={newPasswordId}>
            New password for this user
            <RequiredMark />
          </label>
          <Hint ariaLabel="Explain the New password for this user field">
            At least 8 characters.
          </Hint>
        </div>
        <PasswordInput
          id={newPasswordId}
          name="new-password"
          autoComplete="new-password"
          value={fieldValues.newPassword}
          onChange={(event) => setFieldValue('newPassword', event.target.value)}
          error={fieldErrors.newPassword}
          required
          classNames={fieldClassNames}
        />
      </div>

      <PasswordInput
        label="Your password"
        name="current-password"
        autoComplete="current-password"
        value={fieldValues.currentPassword}
        onChange={(event) => setFieldValue('currentPassword', event.target.value)}
        error={fieldErrors.currentPassword}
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
