import type { TourCategoryResponse } from '@svntravel/contract';
import type { Route } from 'next';

import { Grid } from '@/components/landing/_shared/grid/grid';
import { SectionHeading } from '@/components/landing/home/home-page-content/section-heading/section-heading';

import { AttractionItem } from './attraction-item/attraction-item';

interface AttractionSectionProps {
  tourCategoryList: TourCategoryResponse[];
}

export function AttractionSection({ tourCategoryList }: AttractionSectionProps) {
  if (tourCategoryList.length === 0) return null;

  return (
    <section>
      <SectionHeading title="Top Vietnam Attractions" viewAllHref={'/tours' as Route} />
      <Grid>
        {tourCategoryList.map((tourCategory) => (
          <AttractionItem key={tourCategory.id} tourCategory={tourCategory} />
        ))}
      </Grid>
    </section>
  );
}
