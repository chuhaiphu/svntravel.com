import Link from 'next/link';
import { TbRosetteDiscountCheck } from 'react-icons/tb';

import { QrCodeIcon } from '@/components/primitive/icon/qr-code-icon';

import styles from './why-book-section.module.css';

export function WhyBookSection() {
  return (
    <section className={styles.section}>
      <QrCodeIcon className={styles.icon} />
      <h2 className={styles.title}>Why book with Svntravel?</h2>
      <TbRosetteDiscountCheck className={styles.badge} aria-hidden />
      <p className={styles.description}>
        We are a local travel operator, operating under the management of the Vietnam National
        Authority of Tourism...
      </p>
      <Link href="#" className={styles.viewMoreLink}>
        <span className={styles.label}>View more</span>
      </Link>
    </section>
  );
}
