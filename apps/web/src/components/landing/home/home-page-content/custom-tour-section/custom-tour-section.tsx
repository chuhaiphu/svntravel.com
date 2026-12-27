import Link from 'next/link';
import { LuArrowUpRight } from 'react-icons/lu';

import { CustomTourIcon } from '@/components/primitive/icon/custom-tour-icon';
import { CUSTOM_TOUR_DESCRIPTION } from '@/constants/custom-tour-request-constants';

import styles from './custom-tour-section.module.css';

export function CustomTourSection() {
  return (
    <section className={styles.section}>
      <CustomTourIcon className={styles.icon} />
      <h2 className={styles.title}>Customized Tour</h2>
      <p className={styles.description}>{CUSTOM_TOUR_DESCRIPTION}</p>
      <Link href="/custom-tour" aria-label="Customized Tour" className={styles.arrowLink}>
        <LuArrowUpRight className={styles.arrowIcon} aria-hidden />
      </Link>
    </section>
  );
}
