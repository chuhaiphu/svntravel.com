import { Skeleton } from '@/components/primitive/skeleton/skeleton';

import styles from './app-content-skeleton.module.css';

export type AppContentSkeletonLayout = 'table' | 'panel' | 'tileGrid' | 'listDetail';

const GRID_TILE_COUNT = 12;

interface AppContentSkeletonProps {
  layout: AppContentSkeletonLayout;
}

export function AppContentSkeleton({ layout }: AppContentSkeletonProps) {
  if (layout === 'table') {
    return (
      <div className={styles.stack} aria-hidden="true">
        <Skeleton classNames={{ skeleton: styles.toolbar }} />
        <Skeleton classNames={{ skeleton: styles.table }} />
      </div>
    );
  }

  if (layout === 'panel') {
    return (
      <div className={styles.stack} aria-hidden="true">
        <Skeleton classNames={{ skeleton: styles.panelCard }} />
        <Skeleton classNames={{ skeleton: styles.panelCardShort }} />
      </div>
    );
  }

  if (layout === 'tileGrid') {
    return (
      <div className={styles.tiles} aria-hidden="true">
        <Skeleton classNames={{ skeleton: styles.toolbar }} />
        <div className={styles.tileGrid}>
          {Array.from({ length: GRID_TILE_COUNT }, (_, index) => (
            <Skeleton key={index} classNames={{ skeleton: styles.tile }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.stack} aria-hidden="true">
      <Skeleton classNames={{ skeleton: styles.actions }} />

      <div className={styles.listDetail}>
        <div className={styles.listColumn}>
          <Skeleton classNames={{ skeleton: styles.listBlock }} />
        </div>

        <div className={styles.detailColumn}>
          <Skeleton classNames={{ skeleton: styles.detailBar }} />
          <Skeleton classNames={{ skeleton: styles.detailBlock }} />
        </div>
      </div>
    </div>
  );
}
