import Image from 'next/image';

import styles from './maintenance-screen.module.css';

export function MaintenanceScreen() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <Image
        src="/images/coming-soon.png"
        alt="Under maintenance"
        width={895}
        height={885}
        fetchPriority="high"
        className={styles.image}
      />
    </main>
  );
}
