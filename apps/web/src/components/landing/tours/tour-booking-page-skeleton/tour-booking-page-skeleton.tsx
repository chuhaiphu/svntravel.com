import { Container } from '@/components/landing/_shared/container/container';
import { Skeleton } from '@/components/primitive/skeleton/skeleton';

import styles from './tour-booking-page-skeleton.module.css';

export function TourBookingPageSkeleton() {
  return (
    <div className={styles.page} aria-hidden="true">
      <Container size="xl">
        <Skeleton classNames={{ skeleton: styles.heading }} />
      </Container>

      <Container size="lg" classNames={{ root: styles.body }}>
        <Skeleton classNames={{ skeleton: styles.tourCard }} />
        <Skeleton classNames={{ skeleton: styles.formCard }} />
      </Container>
    </div>
  );
}
