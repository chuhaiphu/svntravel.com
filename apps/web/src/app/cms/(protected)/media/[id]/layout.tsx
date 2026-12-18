import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import styles from './layout.module.css';

const MEDIA_LIST_HREF = '/media' as Route;

export default function CmsMediaDetailLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Link href={MEDIA_LIST_HREF} className={styles.back}>
        <LuArrowLeft aria-hidden />
        Media
      </Link>

      {children}
    </>
  );
}
