import type { ReactNode } from 'react';

import styles from './header.module.css';
import { SidebarToggle } from './sidebar-toggle/sidebar-toggle';
import { UserMenu } from './user-menu/user-menu';

interface HeaderProps {
  navigationDrawer: ReactNode;
}

export function Header({ navigationDrawer }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.leftGroup}>
        {navigationDrawer}
        <SidebarToggle />
      </div>
      <UserMenu />
    </header>
  );
}
