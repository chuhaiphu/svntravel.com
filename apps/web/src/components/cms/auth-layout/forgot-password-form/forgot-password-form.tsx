'use client';

import { forgotPasswordSchema } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition, type SubmitEvent } from 'react';

import { forgotPasswordActionPublic } from '@/actions/auth-actions';
import { Button } from '@/components/primitive/button/button';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors } from '@/hooks/use-form';

import styles from './forgot-password-form.module.css';

export function ForgotPasswordForm() {
  const router = useRouter();
  const pathname = usePathname();

  const isSubmitted = useSearchParams().get('sent') === '1';

  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    { email: '' },
    (input) => {
      const result = forgotPasswordSchema.safeParse(input);
      if (result.success) return { success: true, data: result.data };

      const fieldErrors: FieldErrors<'email'> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as 'email';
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
      const response = await forgotPasswordActionPublic(data);
      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }
      startTransition(() => reset());
      router.replace(`${pathname}?sent=1` as Route);
    });
  }

  if (isSubmitted) {
    return (
      <div className={styles.form}>
        <p className={styles.notice} role="status">
          If an account uses this email address, we have sent it a link to reset the password.
          Check your inbox.
        </p>
        <Link className={styles.link} href={'/login' as Route}>
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <p className={styles.hint}>
        We will email a link to reset your password to the address of your account.
      </p>

      <TextInput
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        value={fieldValues.email}
        onChange={(event) => setFieldValue('email', event.target.value)}
        error={fieldErrors.email}
        disabled={isPending}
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

      <Button
        type="submit"
        isLoading={isPending}
        tone="brand"
        variant="solid"
        size="lg"
        classNames={{ button: styles.submit }}
      >
        {isPending ? 'Sending…' : 'Send link'}
      </Button>

      <Link className={styles.link} href={'/login' as Route}>
        Back to sign in
      </Link>
    </form>
  );
}
