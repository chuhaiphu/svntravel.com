import { ACTOR_KIND } from '@svntravel/contract';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { ForgotPasswordForm } from '@/components/cms/auth-layout/forgot-password-form/forgot-password-form';
import { OPERATOR_HOST } from '@/constants/app-constants';
import { generateActorKind } from '@/utils/generator/generate-actor-kind';

import styles from './page.module.css';

export default function ForgotPasswordPage() {
  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Forgot password</h1>
        <p className={styles.subtitle}>Set a new password</p>
      </div>
      <Suspense fallback={<AppContentSkeleton layout="panel" />}>
        <ForgotPasswordSection />
      </Suspense>
    </>
  );
}

async function ForgotPasswordSection() {
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);
  if (actorKind === ACTOR_KIND.OPERATOR) notFound();

  return <ForgotPasswordForm />;
}
