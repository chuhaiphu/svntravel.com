import Link from 'next/link';

import styles from './not-found.module.css';

export default function LandingNotFound() {
  return (
    <div className={styles.notFound}>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.message}>
        The page you are looking for does not exist or has moved.
      </p>
      <Link href="/" className={styles.homeLink}>
        Back to home
      </Link>
    </div>
  );
}
