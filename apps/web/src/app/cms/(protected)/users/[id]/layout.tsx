import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import styles from './layout.module.css';

const USER_LIST_HREF = '/users' as Route;

export default function CmsUserDetailLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Link href={USER_LIST_HREF} className={styles.back}>
        <LuArrowLeft aria-hidden />
        Users
      </Link>

      {children}
    </>
  );
}
