'use client';

import './global.css';

import { Button } from '@/components/primitive/button/button';

import styles from './global-error.module.css';

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <div className={styles.error} role="alert">
          <div className={styles.card}>
            <h1 className={styles.title}>Something went wrong</h1>
            <p className={styles.message}>The content could not be loaded.</p>
            <Button onClick={retry} classNames={{ button: styles.retry }}>
              Try again
            </Button>
          </div>
        </div>
      </body>
    </html>
  );
}
