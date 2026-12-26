import { Container } from '@/components/landing/_shared/container/container';
import { Grid } from '@/components/landing/_shared/grid/grid';
import { Skeleton } from '@/components/primitive/skeleton/skeleton';

import styles from './category-page-skeleton.module.css';

const CARD_COUNT = 8;

export function CategoryPageSkeleton() {
  return (
    <div className={styles.page} aria-hidden="true">
      <Container size="xl">
        <Skeleton classNames={{ skeleton: styles.heading }} />

        <Grid classNames={{ root: styles.grid }}>
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <Skeleton key={index} classNames={{ skeleton: styles.card }} />
          ))}
        </Grid>
      </Container>
    </div>
  );
}
