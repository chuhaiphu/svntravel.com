import type { ReactNode } from 'react';

import { AppNavigation } from '@/components/cms/app-layout/app-navigation/app-navigation';
import { AppVersion } from '@/components/cms/app-layout/app-version/app-version';

import styles from './sidebar.module.css';

interface SidebarProps {
  brand: ReactNode;
}

export function Sidebar({ brand }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <h2 className={styles.title}>{brand}</h2>
      </div>
      <AppNavigation />
      <div className={styles.footer}>
        <AppVersion />
      </div>
    </aside>
  );
}
