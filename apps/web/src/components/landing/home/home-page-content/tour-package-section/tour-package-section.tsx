import type { TourPublicResponse } from '@svntravel/contract';
import type { Route } from 'next';

import { Grid } from '@/components/landing/_shared/grid/grid';
import { TourItem } from '@/components/landing/_shared/tour-item/tour-item';
import { SectionHeading } from '@/components/landing/home/home-page-content/section-heading/section-heading';

interface TourPackageSectionProps {
  tourList: TourPublicResponse[];
}

export function TourPackageSection({ tourList }: TourPackageSectionProps) {
  if (tourList.length === 0) return null;

  return (
    <section>
      <SectionHeading title="Tour packages" viewAllHref={'/tours' as Route} />
      <Grid>
        {tourList.map((tour) => (
          <TourItem key={tour.id} tour={tour} />
        ))}
      </Grid>
    </section>
  );
}
