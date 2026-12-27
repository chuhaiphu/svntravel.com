import type { TourPublicResponse } from '@svntravel/contract';
import Image from 'next/image';
import Link from 'next/link';
import { LuClock } from 'react-icons/lu';

import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { formatDurationDays } from '@/utils/formatter/format-duration-days';

import styles from './booked-tour-section.module.css';

interface BookedTourSectionProps {
  tour: TourPublicResponse;
}

export function BookedTourSection({ tour }: BookedTourSectionProps) {
  const { slug, title, mainImageUrl, durationDays } = tour;

  return (
    <section className={styles.section}>
      <div className={styles.imageFrame}>
        <Image
          fill
          sizes="(max-width: 768px) 96px, 144px"
          src={mainImageUrl || '/images/image-placeholder.png'}
          alt={title}
          placeholder={IMAGE_SKELETON_PLACEHOLDER}
          className={styles.image}
        />
      </div>

      <div className={styles.info}>
        <h2 className={styles.title}>
          <Link href={`/tours/${slug}`} className={styles.titleLink}>
            {title}
          </Link>
        </h2>

        {durationDays !== null && (
          <p className={styles.duration}>
            <LuClock aria-hidden className={styles.durationIcon} />
            Duration: {formatDurationDays(durationDays)}
          </p>
        )}
      </div>
    </section>
  );
}
