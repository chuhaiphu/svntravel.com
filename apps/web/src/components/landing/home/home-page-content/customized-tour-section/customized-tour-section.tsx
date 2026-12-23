import Link from 'next/link';
import { LuArrowUpRight } from 'react-icons/lu';

import { CustomTourIcon } from '@/components/primitive/icon/custom-tour-icon';

import styles from './customized-tour-section.module.css';

export function CustomizedTourSection() {
  return (
    <section className={styles.section}>
      <CustomTourIcon className={styles.icon} />
      <h2 className={styles.title}>Customized Tour</h2>
      <p className={styles.description}>
        Design your own tour by selecting the days and itinerary that suit your plans.
      </p>
      <Link href="#" aria-label="Customized Tour" className={styles.arrowLink}>
        <LuArrowUpRight className={styles.arrowIcon} aria-hidden />
      </Link>
    </section>
  );
}
