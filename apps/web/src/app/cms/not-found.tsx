import Link from 'next/link';

import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.notFound}>
      <div className={styles.card}>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.message}>
          The page you are looking for does not exist or has moved.
        </p>
        <Link href="/" className={styles.homeLink}>
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
