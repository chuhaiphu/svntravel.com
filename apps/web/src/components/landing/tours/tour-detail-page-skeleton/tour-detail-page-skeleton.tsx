import { Container } from '@/components/landing/_shared/container/container';
import { Skeleton } from '@/components/primitive/skeleton/skeleton';

import styles from './tour-detail-page-skeleton.module.css';

export function TourDetailPageSkeleton() {
  return (
    <div className={styles.page} aria-hidden="true">
      <Container size="xl">
        <Skeleton classNames={{ skeleton: styles.heading }} />

        <div className={styles.body}>
          <Skeleton classNames={{ skeleton: styles.infoBar }} />
          <Skeleton classNames={{ skeleton: styles.content }} />
          <Skeleton classNames={{ skeleton: styles.side }} />
        </div>
      </Container>
    </div>
  );
}
