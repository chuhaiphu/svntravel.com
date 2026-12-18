'use client';

import {
  trimToNull,
  updateUserProfileSchema,
  type UpdateUserProfileRequest,
  type UserResponse,
} from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './user-info-form-dialog-content.module.css';

export const USER_INFO_FORM_ID = 'user-info-form';

interface UserInfoFieldValues {
  fullName: string;
}

const validateUserInfoFields: FormValidator<
  UserInfoFieldValues,
  'fullName',
  UpdateUserProfileRequest
> = (values) => {
  const result = updateUserProfileSchema.safeParse({ fullName: trimToNull(values.fullName) });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<'fullName'> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as 'fullName';
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface UserInfoFormDialogContentProps {
  user: UserResponse;
  formError: string | null;
  onSubmit: (input: UpdateUserProfileRequest) => void;
}

export function UserInfoFormDialogContent({
  user,
  formError,
  onSubmit,
}: UserInfoFormDialogContentProps) {
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { fullName: user.fullName ?? '' },
    validateUserInfoFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form id={USER_INFO_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Full name"
        name="fullName"
        autoComplete="name"
        value={fieldValues.fullName}
        onChange={(event) => setFieldValue('fullName', event.target.value)}
        error={fieldErrors.fullName}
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
