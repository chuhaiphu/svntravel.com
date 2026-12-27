import type { TourPublicResponse } from '@svntravel/contract';
import Image from 'next/image';
import Link from 'next/link';
import { LuClock } from 'react-icons/lu';

import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { formatDurationDays } from '@/utils/formatter/format-duration-days';

import styles from './booked-tour-card.module.css';

interface BookedTourCardProps {
  tour: TourPublicResponse;
}

export function BookedTourCard({ tour }: BookedTourCardProps) {
  const { slug, title, mainImageUrl, durationDays } = tour;

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Your tour</h2>

      <div className={styles.imageFrame}>
        <Image
          fill
          sizes="(max-width: 768px) 100vw, 264px"
          src={mainImageUrl || '/images/image-placeholder.png'}
          alt={title}
          placeholder={IMAGE_SKELETON_PLACEHOLDER}
          className={styles.image}
        />
      </div>

      <Link href={`/tours/${slug}`} className={styles.tourLink}>
        {title}
      </Link>

      {durationDays !== null && (
        <div className={styles.duration}>
          <LuClock aria-hidden className={styles.durationIcon} />
          <div>
            <p className={styles.durationLabel}>Duration</p>
            <p>{formatDurationDays(durationDays)}</p>
          </div>
        </div>
      )}
    </section>
  );
}
