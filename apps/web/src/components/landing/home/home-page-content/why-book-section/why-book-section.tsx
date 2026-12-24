import Link from 'next/link';
import { TbRosetteDiscountCheck } from 'react-icons/tb';

import { QrCodeIcon } from '@/components/primitive/icon/qr-code-icon';
import { WHY_BOOK_DESCRIPTION, WHY_BOOK_TITLE } from '@/constants/why-book-constants';

import styles from './why-book-section.module.css';

export function WhyBookSection() {
  return (
    <section className={styles.section}>
      <QrCodeIcon className={styles.icon} />
      <h2 className={styles.title}>{WHY_BOOK_TITLE}</h2>
      <TbRosetteDiscountCheck className={styles.badge} aria-hidden />
      <p className={styles.description}>{WHY_BOOK_DESCRIPTION}</p>
      <Link href="#" className={styles.viewMoreLink}>
        <span className={styles.label}>View more</span>
      </Link>
    </section>
  );
}
