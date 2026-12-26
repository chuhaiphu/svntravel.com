import { ACTOR_KIND } from '@svntravel/contract';
import type { Route } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ResetPasswordForm } from '@/components/cms/auth-layout/reset-password-form/reset-password-form';
import { OPERATOR_HOST } from '@/constants/app-constants';
import { generateActorKind } from '@/utils/generator/generate-actor-kind';

import styles from './page.module.css';

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Reset password</h1>
      </div>
      <Suspense fallback={<AppContentSkeleton layout="panel" />}>
        <ResetPasswordSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ResetPasswordSection({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  if (actorKind === ACTOR_KIND.OPERATOR) notFound();

  const { token } = await searchParams;

  if (!token) {
    return (
      <>
        <p className={styles.notice} role="alert">
          This link is incomplete. Request a new link to reset your password.
        </p>
        <Link className={styles.link} href={'/forgot-password' as Route}>
          Forgot password?
        </Link>
      </>
    );
  }

  return (
    <>
      <p className={styles.subtitle}>Enter a new password for your account.</p>
      <ResetPasswordForm token={token} />
    </>
  );
}
