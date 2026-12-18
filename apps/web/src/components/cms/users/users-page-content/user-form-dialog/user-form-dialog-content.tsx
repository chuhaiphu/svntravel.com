'use client';

import {
  createUserSchema,
  trimToNull,
  type CreateUserRequest,
  type UserRoleResponse,
} from '@svntravel/contract';
import { useId, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { hasFullAccess } from '@/utils/predicate/has-full-access';

import styles from './user-form-dialog-content.module.css';

export const USER_FORM_ID = 'user-form';

type UserFieldName = 'email' | 'fullName' | 'password' | 'userRoleId';

interface UserFieldValues {
  email: string;
  fullName: string;
  password: string;
  userRoleId: string;
}

const validateUserFields: FormValidator<UserFieldValues, UserFieldName, CreateUserRequest> = (
  values,
) => {
  const result = createUserSchema.safeParse({
    ...values,
    fullName: trimToNull(values.fullName),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<UserFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as UserFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface UserFormDialogContentProps {
  userRoleList: UserRoleResponse[];
  formError: string | null;
  onSubmit: (input: CreateUserRequest) => void;
}

export function UserFormDialogContent({
  userRoleList,
  formError,
  onSubmit,
}: UserFormDialogContentProps) {
  const passwordId = useId();
  const { getActor } = useCurrentActorContext();
  const actor = getActor();
  const hasActorFullAccess = hasFullAccess(actor);
  const assignableRoleList = hasActorFullAccess
    ? userRoleList
    : userRoleList.filter((role) => !role.isOwner);

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { email: '', fullName: '', password: '', userRoleId: '' },
    validateUserFields,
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

  const selectClassNames = {
    wrapper: styles.field,
    label: styles.label,
    trigger: styles.control,
    error: styles.error,
  };

  return (
    <form id={USER_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        value={fieldValues.email}
        onChange={(event) => setFieldValue('email', event.target.value)}
        error={fieldErrors.email}
        required
        classNames={fieldClassNames}
      />

      <TextInput
        label="Full name"
        name="fullName"
        autoComplete="name"
        value={fieldValues.fullName}
        onChange={(event) => setFieldValue('fullName', event.target.value)}
        error={fieldErrors.fullName}
        classNames={fieldClassNames}
      />

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={passwordId}>
            Password
            <RequiredMark />
          </label>
          <Hint ariaLabel="Explain the Password field">At least 8 characters.</Hint>
        </div>
        <PasswordInput
          id={passwordId}
          name="new-password"
          autoComplete="new-password"
          value={fieldValues.password}
          onChange={(event) => setFieldValue('password', event.target.value)}
          error={fieldErrors.password}
          required
          classNames={fieldClassNames}
        />
      </div>

      <SingleSelect
        label="Role"
        value={fieldValues.userRoleId}
        onValueChange={(value) => setFieldValue('userRoleId', value)}
        options={assignableRoleList.map((role) => ({
          value: role.id,
          label: role.name,
        }))}
        placeholder="Select a role"
        error={fieldErrors.userRoleId}
        required
        classNames={selectClassNames}
      />

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
