import Image from 'next/image';

import styles from './brand-introduction.module.css';

export function BrandIntroduction() {
  return (
    <h1 className={styles.heading} aria-label="Svntravel - Discover the S Shape of Vietnam">
      <Image
        src="/images/svntravel-logo.png"
        alt="S"
        width={103}
        height={147}
        loading="eager"
        className={styles.logo}
      />
      <span>
        <span className={styles.name}>vn travel</span>
        <span className={styles.slogan}>Discover the S Shape of Vietnam</span>
      </span>
    </h1>
  );
}
