'use client';

import type { Province } from '@svntravel/contract';

import { Grid } from '@/components/landing/_shared/grid/grid';
import { LoadMoreButton } from '@/components/landing/_shared/load-more-button/load-more-button';
import { TourItem } from '@/components/landing/_shared/tour-item/tour-item';
import { useIncrementalFetch } from '@/hooks/use-incremental-fetch';
import type { TourListItem } from '@/interfaces/tour-interfaces';

import styles from './tour-list.module.css';

interface TourListProps {
  tourCategoryId?: string;
  provinceList?: Province[];
  initialTourList: TourListItem[];
  tourCount: number;
}

export function TourList({
  tourCategoryId,
  provinceList,
  initialTourList,
  tourCount,
}: TourListProps) {
  const { itemList, total, hasMore, isFetchingMore, fetchMore } = useIncrementalFetch({
    apiPath: '/api/tours',
    filter: { tourCategoryId, provinces: provinceList },
    initialItemList: initialTourList,
    initialTotal: tourCount,
  });

  if (itemList.length === 0) return <p className={styles.empty}>No tours yet.</p>;

  return (
    <div>
      <Grid classNames={{ root: styles.grid }}>
        {itemList.map((tour) => (
          <TourItem key={tour.id} tour={tour} />
        ))}
      </Grid>
      <LoadMoreButton
        hasMore={hasMore}
        isLoading={isFetchingMore}
        statusMessage={`Showing ${itemList.length} of ${total} tours.`}
        onClick={fetchMore}
      />
    </div>
  );
}
