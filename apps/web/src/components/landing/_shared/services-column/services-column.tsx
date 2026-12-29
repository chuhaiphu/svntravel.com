import Link from 'next/link';
import { LuArrowUpRight } from 'react-icons/lu';

import styles from './services-column.module.css';

const SERVICE_LIST = [
  'Vietnam package tour',
  'VIP airport',
  'MICE events',
  'Vietnam visa',
  'Travel car rental',
];

export function ServicesColumn() {
  return (
    <ul className={styles.serviceList}>
      {SERVICE_LIST.map((service) => (
        <li key={service} className={styles.service}>
          <Link href="#" className={styles.serviceLink}>
            <span className={styles.label}>{service}</span>
            <LuArrowUpRight className={styles.serviceIcon} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
