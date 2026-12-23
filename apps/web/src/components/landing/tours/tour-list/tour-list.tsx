'use client';

import { Grid } from '@/components/landing/_shared/grid/grid';
import { LoadMoreButton } from '@/components/landing/_shared/load-more-button/load-more-button';
import { TourItem } from '@/components/landing/_shared/tour-item/tour-item';
import { useLoadMore } from '@/hooks/use-load-more';
import type { TourListItem } from '@/interfaces/tour-interfaces';

import styles from './tour-list.module.css';

interface TourListProps {
  tourCategoryId?: string;
  firstTourList: TourListItem[];
  tourCount: number;
}

export function TourList({ tourCategoryId, firstTourList, tourCount }: TourListProps) {
  const { listRef, itemList, total, hasMore, isLoadingMore, loadMore } = useLoadMore({
    apiPath: '/api/tours',
    filter: { tourCategoryId },
    firstItemList: firstTourList,
    firstTotal: tourCount,
  });

  if (itemList.length === 0) return <p className={styles.empty}>No tours yet.</p>;

  return (
    <div>
      <Grid ref={listRef} classNames={{ root: styles.grid }}>
        {itemList.map((tour) => (
          <TourItem key={tour.id} tour={tour} />
        ))}
      </Grid>
      <LoadMoreButton
        hasMore={hasMore}
        isLoading={isLoadingMore}
        statusMessage={`Showing ${itemList.length} of ${total} tours.`}
        onClick={loadMore}
      />
    </div>
  );
}
