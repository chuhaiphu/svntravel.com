'use client';

import { useState, type ReactNode } from 'react';
import { LuMenu } from 'react-icons/lu';

import { AppNavigation } from '@/components/cms/app-layout/app-navigation/app-navigation';
import { AppVersion } from '@/components/cms/app-layout/app-version/app-version';
import { SideDrawer } from '@/components/primitive/side-drawer/side-drawer';
import { useMediaQuery } from '@/hooks/use-media-query';

import styles from './navigation-drawer.module.css';

const SHELL_WIDE_MEDIA_QUERY = '(width >= 64rem)';

interface NavigationDrawerProps {
  brand: ReactNode;
}

export function NavigationDrawer({ brand }: NavigationDrawerProps) {
  const isShellWide = useMediaQuery(SHELL_WIDE_MEDIA_QUERY);
  const [isOpen, setIsOpen] = useState(false);

  if (isShellWide && isOpen) {
    setIsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-label="Open menu"
        onClick={() => setIsOpen(true)}
      >
        <LuMenu className={styles.triggerIcon} aria-hidden />
      </button>

      <SideDrawer
        side="left"
        open={isOpen}
        onOpenChange={setIsOpen}
        renderHeader={() => brand}
        closeLabel="Close menu"
        classNames={{
          popup: styles.popup,
          header: styles.header,
          title: styles.title,
          close: styles.close,
        }}
      >
        <AppNavigation onNavigate={() => setIsOpen(false)} />
        <div className={styles.footer}>
          <AppVersion />
        </div>
      </SideDrawer>
    </>
  );
}
