'use client';

import { signInSchema } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type SubmitEvent } from 'react';

import { signInActionPrivate } from '@/actions/auth-actions';
import { Button } from '@/components/primitive/button/button';
import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { CMS_PUBLIC_PATH_SET } from '@/constants/auth-constants';
import { useForm, type FieldErrors } from '@/hooks/use-form';

import styles from './login-form.module.css';

function parseSafeRedirectPath(
  candidatePath: string | undefined,
  fallbackPath: string,
  blockedPathSet: ReadonlySet<string>,
): string {
  if (!candidatePath) return fallbackPath;

  let safeUrl: URL;
  try {
    safeUrl = new URL(candidatePath, 'https://placeholder.invalid');
  } catch {
    return fallbackPath;
  }

  if (safeUrl.origin !== 'https://placeholder.invalid') return fallbackPath;

  if (blockedPathSet.has(safeUrl.pathname)) return fallbackPath;

  return safeUrl.pathname + safeUrl.search;
}

export function LoginForm({
  sessionExpired,
  passwordReset,
  passwordChanged,
  emailChanged,
  isForgotPasswordShown,
  next,
}: {
  sessionExpired: boolean;
  passwordReset: boolean;
  passwordChanged: boolean;
  emailChanged: boolean;
  isForgotPasswordShown: boolean;
  next?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    { email: '', password: '' },
    (input) => {
      const result = signInSchema.safeParse(input);
      if (result.success) return { success: true, data: result.data };

      const fieldErrors: FieldErrors<'email' | 'password'> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as 'email' | 'password';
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
      const response = await signInActionPrivate(data);
      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }
      startTransition(() => reset());
      router.push(parseSafeRedirectPath(next, '/', CMS_PUBLIC_PATH_SET) as Route);
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {sessionExpired && (
        <p className={styles.notice} role="status">
          Your session has expired. Sign in again.
        </p>
      )}

      {passwordReset && (
        <p className={styles.noticeSuccess} role="status">
          Your password has been reset. Sign in with your new password.
        </p>
      )}

      {passwordChanged && (
        <p className={styles.noticeSuccess} role="status">
          Your password has been changed. Sign in with your new password.
        </p>
      )}

      {emailChanged && (
        <p className={styles.noticeSuccess} role="status">
          Your email has been changed. Sign in with your new email.
        </p>
      )}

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

      <PasswordInput
        label="Password"
        name="password"
        autoComplete="current-password"
        value={fieldValues.password}
        onChange={(event) => setFieldValue('password', event.target.value)}
        error={fieldErrors.password}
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
        {isPending ? 'Signing in…' : 'Login'}
      </Button>

      {isForgotPasswordShown && (
        <Link className={styles.link} href={'/forgot-password' as Route}>
          Forgot password?
        </Link>
      )}
    </form>
  );
}
