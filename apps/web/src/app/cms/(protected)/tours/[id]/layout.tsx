import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import styles from './layout.module.css';

const TOUR_LIST_HREF = '/tours' as Route;

export default function CmsTourDetailLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Link href={TOUR_LIST_HREF} className={styles.back}>
        <LuArrowLeft aria-hidden />
        Tours
      </Link>

      {children}
    </>
  );
}
