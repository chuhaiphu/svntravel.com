'use client';

import {
  trimToNull,
  updateUserProfileSchema,
  type CurrentActorResponse,
  type UpdateUserProfileRequest,
} from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './profile-info-form-dialog-content.module.css';

export const PROFILE_INFO_FORM_ID = 'profile-info-form';

interface ProfileInfoFieldValues {
  fullName: string;
}

const validateProfileInfoFields: FormValidator<
  ProfileInfoFieldValues,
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

interface ProfileInfoFormDialogContentProps {
  actor: CurrentActorResponse;
  formError: string | null;
  onSubmit: (input: UpdateUserProfileRequest) => void;
}

export function ProfileInfoFormDialogContent({
  actor,
  formError,
  onSubmit,
}: ProfileInfoFormDialogContentProps) {
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { fullName: actor.fullName ?? '' },
    validateProfileInfoFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form id={PROFILE_INFO_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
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
