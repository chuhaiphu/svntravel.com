'use client';

import {
  changeUserEmailSchema,
  type ChangeUserEmailRequest,
  type UserResponse,
} from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './user-email-form-dialog-content.module.css';

export const USER_EMAIL_FORM_ID = 'user-email-form';

interface UserEmailFieldValues {
  email: string;
}

const validateUserEmailFields: FormValidator<
  UserEmailFieldValues,
  'email',
  ChangeUserEmailRequest
> = (values) => {
  const result = changeUserEmailSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<'email'> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as 'email';
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface UserEmailFormDialogContentProps {
  user: UserResponse;
  formError: string | null;
  onSubmit: (input: ChangeUserEmailRequest) => void;
}

export function UserEmailFormDialogContent({
  user,
  formError,
  onSubmit,
}: UserEmailFormDialogContentProps) {
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { email: user.email },
    validateUserEmailFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form id={USER_EMAIL_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Sign-in email"
        type="email"
        name="email"
        autoComplete="email"
        value={fieldValues.email}
        onChange={(event) => setFieldValue('email', event.target.value)}
        error={fieldErrors.email}
        required
        classNames={{
          wrapper: styles.field,
          label: styles.label,
          input: styles.input,
          error: styles.error,
        }}
      />

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
