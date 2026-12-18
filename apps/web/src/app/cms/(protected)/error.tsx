'use client';

import { Button } from '@/components/primitive/button/button';

import styles from './error.module.css';

export default function AppError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className={styles.error} role="alert">
      <h2 className={styles.title}>Something went wrong</h2>
      <p className={styles.message}>The content could not be loaded.</p>
      <Button onClick={retry} classNames={{ button: styles.retry }}>
        Try again
      </Button>
    </div>
  );
}
