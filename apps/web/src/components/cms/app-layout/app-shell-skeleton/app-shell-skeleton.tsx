import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { Skeleton } from '@/components/primitive/skeleton/skeleton';

import styles from './app-shell-skeleton.module.css';

const NAV_ITEM_COUNT = 7;

export function AppShellSkeleton() {
  return (
    <div className={styles.shell} aria-hidden="true">
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Skeleton classNames={{ skeleton: styles.brand }} />
        </div>
        <div className={styles.nav}>
          {Array.from({ length: NAV_ITEM_COUNT }).map((_, index) => (
            <Skeleton key={index} classNames={{ skeleton: styles.navItem }} />
          ))}
        </div>
      </aside>

      <div className={styles.body}>
        <header className={styles.header}>
          <Skeleton classNames={{ skeleton: styles.headerItem }} />
        </header>
        <main className={styles.main}>
          <AppContentSkeleton layout="panel" />
        </main>
      </div>
    </div>
  );
}
