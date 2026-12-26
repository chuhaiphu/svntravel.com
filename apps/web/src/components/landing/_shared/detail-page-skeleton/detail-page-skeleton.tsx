import { Container } from '@/components/landing/_shared/container/container';
import { Skeleton } from '@/components/primitive/skeleton/skeleton';

import styles from './detail-page-skeleton.module.css';

export function DetailPageSkeleton() {
  return (
    <div className={styles.page} aria-hidden="true">
      <Container size="xl">
        <Skeleton classNames={{ skeleton: styles.heading }} />
      </Container>

      <Container size="lg" classNames={{ root: styles.body }}>
        <Skeleton classNames={{ skeleton: styles.infoBar }} />
        <Skeleton classNames={{ skeleton: styles.content }} />
      </Container>
    </div>
  );
}
