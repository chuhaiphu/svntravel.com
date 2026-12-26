import { ACTOR_KIND } from '@svntravel/contract';
import { headers } from 'next/headers';
import { Suspense } from 'react';

import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { LoginForm } from '@/components/cms/auth-layout/login-form/login-form';
import { VinaupLogoIcon } from '@/components/primitive/icon/vinaup-logo-icon';
import { OPERATOR_HOST } from '@/constants/app-constants';
import { generateActorKind } from '@/utils/generator/generate-actor-kind';

import styles from './page.module.css';

type LoginSearchParams = {
  invalid?: string;
  reset?: string;
  'password-changed'?: string;
  'email-changed'?: string;
  next?: string;
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title} aria-label="VinaUp">
          <VinaupLogoIcon className={styles.logo} />
        </h1>
      </div>
      <Suspense fallback={<AppContentSkeleton layout="panel" />}>
        <LoginFormSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function LoginFormSection({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  const params = await searchParams;
  const host = (await headers()).get('host') ?? '';
  const actorKind = generateActorKind(host, OPERATOR_HOST);

  return (
    <LoginForm
      sessionExpired={params.invalid === '1'}
      passwordReset={params.reset === '1'}
      passwordChanged={params['password-changed'] === '1'}
      emailChanged={params['email-changed'] === '1'}
      isForgotPasswordShown={actorKind === ACTOR_KIND.USER}
      next={params.next}
    />
  );
}
