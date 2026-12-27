import type { TourPublicResponse } from '@svntravel/contract';
import Link from 'next/link';
import { LuClock } from 'react-icons/lu';

import { CategoryLinkList } from '@/components/landing/_shared/category-link-list/category-link-list';
import { PRICE_ON_REQUEST_LABEL } from '@/constants/tour-constants';
import { formatDurationDays } from '@/utils/formatter/format-duration-days';
import { formatPrice } from '@/utils/formatter/format-price';

import styles from './tour-heading.module.css';

interface TourHeadingProps {
  tour: TourPublicResponse;
  inquiryUrl: string | null;
}

export function TourHeading({ tour, inquiryUrl }: TourHeadingProps) {
  const { slug, title, durationDays, adultPrice, discountPrice, categories } = tour;
  const price = discountPrice ?? adultPrice;
  const hasPrice = price !== null;
  const hasDiscount = discountPrice !== null && adultPrice !== null;

  return (
    <div className={styles.panel}>
      <div className={styles.info}>
        <h1 className={styles.title}>{title}</h1>

        <p className={styles.price}>
          {hasPrice ? (
            <strong className={styles.priceAmount}>
              <span className={styles.currency}>₫</span>
              {formatPrice(price)}
            </strong>
          ) : (
            PRICE_ON_REQUEST_LABEL
          )}
          {hasDiscount && <s className={styles.originalPrice}>₫{formatPrice(adultPrice)}</s>}
        </p>

        <div className={styles.factList}>
          {durationDays !== null && (
            <p className={styles.duration}>
              <LuClock aria-hidden className={styles.durationIcon} />
              Duration: {formatDurationDays(durationDays)}
            </p>
          )}
          <CategoryLinkList categoriesPath="/tours/categories" categoryList={categories} />
        </div>
      </div>

      {(hasPrice || inquiryUrl) && (
        <div className={styles.actionList}>
          {hasPrice && (
            <Link href={`/tours/${slug}/booking`} className={styles.actionLink}>
              <span className={styles.label}>Book now</span>
            </Link>
          )}
          {inquiryUrl && (
            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionLink}
            >
              <span className={styles.label}>Inquire now</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
