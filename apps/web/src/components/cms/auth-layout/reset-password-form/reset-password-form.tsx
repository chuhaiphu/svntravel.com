'use client';

import { resetPasswordLinkSchema } from '@svntravel/contract';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useId, useState, useTransition, type SubmitEvent } from 'react';

import { resetPasswordActionPublic } from '@/actions/auth-actions';
import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { useForm, type FieldErrors } from '@/hooks/use-form';

import styles from './reset-password-form.module.css';

type ResetField = 'token' | 'newPassword';

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const newPasswordId = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    { token, newPassword: '' },
    (input) => {
      const result = resetPasswordLinkSchema.safeParse(input);
      if (result.success) return { success: true, data: result.data };

      const fieldErrors: FieldErrors<ResetField> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as ResetField;
        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      return { success: false, fieldErrors };
    },
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const data = validateAll();
    if (!data) return;

    startTransition(async () => {
      const response = await resetPasswordActionPublic(data);
      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }
      startTransition(() => reset());
      router.push('/login?reset=1' as Route);
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={newPasswordId}>
            New password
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
          disabled={isPending}
          classNames={{
            wrapper: styles.field,
            input: styles.input,
            error: styles.error,
          }}
        />
      </div>

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <Button
        type="submit"
        isLoading={isPending}
        tone="brand"
        variant="solid"
        size="lg"
        classNames={{ button: styles.submit }}
      >
        {isPending ? 'Resetting…' : 'Reset password'}
      </Button>
    </form>
  );
}
