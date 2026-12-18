'use client';

import styles from './error.module.css';

export default function LandingError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className={styles.error} role="alert">
      <h1 className={styles.title}>Something went wrong</h1>
      <p className={styles.message}>The content could not be loaded.</p>
      <button type="button" onClick={retry} className={styles.retry}>
        <span className={styles.label}>Try again</span>
      </button>
    </div>
  );
}
