'use client';

import { useTransition } from 'react';

import { Loader } from '@/components/primitive/loader/loader';

import styles from './error.module.css';

export default function LandingError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className={styles.error} role="alert">
      <h1 className={styles.title}>Something went wrong</h1>
      <p className={styles.message}>The content could not be loaded.</p>
      <button
        type="button"
        onClick={() => startTransition(retry)}
        disabled={isPending}
        className={styles.retry}
      >
        <span className={styles.label}>Try again</span>
        {isPending && <Loader />}
      </button>
    </div>
  );
}
