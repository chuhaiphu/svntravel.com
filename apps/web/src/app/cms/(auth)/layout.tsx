import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { CMS_TITLE } from '@/constants/app-constants';

import styles from './layout.module.css';

export const metadata: Metadata = {
  title: CMS_TITLE,
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <main className={styles.card}>{children}</main>
    </div>
  );
}
