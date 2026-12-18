import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import styles from './layout.module.css';

const PAGE_LIST_HREF = '/pages' as Route;

export default function CmsPageDetailLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Link href={PAGE_LIST_HREF} className={styles.back}>
        <LuArrowLeft aria-hidden />
        Pages
      </Link>

      {children}
    </>
  );
}
