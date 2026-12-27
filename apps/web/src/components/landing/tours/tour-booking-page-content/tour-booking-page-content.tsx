import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import type { BookableTour } from '@/interfaces/tour-interfaces';

import { BookedTourSection } from './booked-tour-section/booked-tour-section';
import { BookingForm } from './booking-form/booking-form';
import styles from './tour-booking-page-content.module.css';

interface TourBookingPageContentProps {
  tour: BookableTour;
  captchaSiteKey: string | null;
}

export function TourBookingPageContent({ tour, captchaSiteKey }: TourBookingPageContentProps) {
  return (
    <div className={styles.page}>
      <Container size="xl">
        <PageHeading title="Book your tour" />
      </Container>

      <Container size="lg" classNames={{ root: styles.body }}>
        <div className={styles.formCard}>
          <BookedTourSection tour={tour} />
          <BookingForm
            tourId={tour.id}
            adultPrice={tour.adultPrice}
            discountPrice={tour.discountPrice}
            childPrice={tour.childPrice}
            captchaSiteKey={captchaSiteKey}
          />
        </div>
      </Container>
    </div>
  );
}
