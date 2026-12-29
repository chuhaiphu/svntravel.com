import { ServicesColumn } from '@/components/landing/_shared/services-column/services-column';

import styles from './services-card.module.css';

export function ServicesCard() {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Our services</h2>
      <ServicesColumn />
    </section>
  );
}
