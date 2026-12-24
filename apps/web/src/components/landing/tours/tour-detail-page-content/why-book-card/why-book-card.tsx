import Link from 'next/link';
import { TbRosetteDiscountCheck } from 'react-icons/tb';

import { WHY_BOOK_DESCRIPTION, WHY_BOOK_TITLE } from '@/constants/why-book-constants';

import styles from './why-book-card.module.css';

export function WhyBookCard() {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>{WHY_BOOK_TITLE}</h2>
      <p className={styles.description}>{WHY_BOOK_DESCRIPTION}</p>
      <div className={styles.footer}>
        <Link href="#" className={styles.viewMoreLink}>
          <span className={styles.label}>View more</span>
        </Link>
        <TbRosetteDiscountCheck className={styles.badge} aria-hidden />
      </div>
    </section>
  );
}
