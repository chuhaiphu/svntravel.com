import type { TourCategoryResponse } from '@svntravel/contract';

import { GridItem } from '@/components/landing/_shared/grid/grid-item/grid-item';

import styles from './attraction-item.module.css';

interface AttractionItemProps {
  tourCategory: TourCategoryResponse;
}

export function AttractionItem({ tourCategory }: AttractionItemProps) {
  const { tourCount } = tourCategory.meta;

  return (
    <GridItem
      href={`/tours/categories/${tourCategory.slug}`}
      imageUrl={tourCategory.mainImageUrl}
      imageAlt={tourCategory.title}
    >
      <h3 className={styles.title}>{tourCategory.title}</h3>
      <p className={styles.tourCount}>
        {tourCount === 1 ? '1 activity' : `${tourCount} activities`}
      </p>
    </GridItem>
  );
}
