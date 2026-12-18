'use client';

import { Suspense, type ReactNode } from 'react';

import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { useAppSidebarStore } from '@/stores/cms/app-sidebar-store';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './cms-app-shell.module.css';

interface CmsAppShellProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
}

export function CmsAppShell({ sidebar, header, children }: CmsAppShellProps) {
  const isCollapsed = useAppSidebarStore((state) => state.isCollapsed);

  return (
    <div className={generateClassNames(styles.shell, isCollapsed && styles.shellCollapsed)}>
      <div className={styles.sidebarSlot} inert={isCollapsed}>
        {sidebar}
      </div>

      <div className={styles.body}>
        {header}
        <main className={styles.content}>
          <Suspense fallback={<AppContentSkeleton layout="panel" />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
