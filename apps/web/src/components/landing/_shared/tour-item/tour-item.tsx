import { GridItem } from '@/components/landing/_shared/grid/grid-item/grid-item';
import { EyeIcon } from '@/components/primitive/icon/eye-icon';
import { PRICE_ON_REQUEST_LABEL } from '@/constants/tour-constants';
import type { TourListItem } from '@/interfaces/tour-interfaces';
import { formatPrice } from '@/utils/formatter/format-price';

import styles from './tour-item.module.css';

interface TourItemProps {
  tour: TourListItem;
}

export function TourItem({ tour }: TourItemProps) {
  const price = tour.discountPrice ?? tour.adultPrice;

  return (
    <GridItem href={`/tours/${tour.slug}`} imageUrl={tour.mainImageUrl} imageAlt={tour.title}>
      <h3 className={styles.title}>{tour.title}</h3>

      <div className={styles.meta}>
        <span className={styles.stat}>
          <EyeIcon className={styles.viewsIcon} />
          {tour.views}
        </span>
        <span className={styles.price}>
          {price === null ? (
            PRICE_ON_REQUEST_LABEL
          ) : (
            <>
              From <strong className={styles.priceAmount}>₫{formatPrice(price)}</strong>
            </>
          )}
        </span>
      </div>
    </GridItem>
  );
}
