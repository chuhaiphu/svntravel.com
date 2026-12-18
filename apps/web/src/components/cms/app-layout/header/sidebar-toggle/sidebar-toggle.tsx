'use client';

import { VscLayoutSidebarLeft, VscLayoutSidebarLeftOff } from 'react-icons/vsc';

import { useAppSidebarStore } from '@/stores/cms/app-sidebar-store';

import styles from './sidebar-toggle.module.css';

export function SidebarToggle() {
  const isCollapsed = useAppSidebarStore((state) => state.isCollapsed);
  const toggle = useAppSidebarStore((state) => state.toggle);

  const Icon = isCollapsed ? VscLayoutSidebarLeftOff : VscLayoutSidebarLeft;

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label="Toggle sidebar"
      aria-pressed={!isCollapsed}
      onClick={toggle}
    >
      <Icon className={styles.icon} aria-hidden />
    </button>
  );
}
