import type { SiteSettingBannerResponse } from '@svntravel/contract';
import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { Carousel } from '@/components/primitive/carousel/carousel';
import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { parseNavHref } from '@/utils/parser/parse-nav-href';
import { isMailtoOrTelUrl } from '@/utils/predicate/is-mailto-or-tel-url';
import { isOffSiteUrl } from '@/utils/predicate/is-off-site-url';

import styles from './banner-carousel-section.module.css';

interface BannerCarouselSectionProps {
  bannerList: SiteSettingBannerResponse[];
}

export function BannerCarouselSection({ bannerList }: BannerCarouselSectionProps) {
  if (bannerList.length === 0) return null;

  const slideList = bannerList.map((banner, index) => {
    const hasText = Boolean(banner.title || banner.subTitle);
    const slideContent = (
      <>
        <Image
          src={banner.imageUrl}
          alt=""
          fill
          sizes="(max-width: 1200px) 100vw, 1168px"
          loading={index === 0 ? 'eager' : undefined}
          fetchPriority={index === 0 ? 'high' : 'low'}
          placeholder={IMAGE_SKELETON_PLACEHOLDER}
          className={styles.image}
        />
        {hasText && (
          <div className={styles.overlay}>
            {banner.title && <p className={styles.title}>{banner.title}</p>}
            {banner.subTitle && <p className={styles.subTitle}>{banner.subTitle}</p>}
          </div>
        )}
      </>
    );

    if (!banner.href) {
      return (
        <div key={banner.id} className={styles.slide}>
          {slideContent}
        </div>
      );
    }

    const href = parseNavHref(banner.href);

    if (isMailtoOrTelUrl(href)) {
      return (
        <a key={banner.id} href={href} className={styles.slide}>
          {slideContent}
        </a>
      );
    }

    return isOffSiteUrl(href) ? (
      <a
        key={banner.id}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.slide}
      >
        {slideContent}
      </a>
    ) : (
      <Link key={banner.id} href={href as Route} className={styles.slide}>
        {slideContent}
      </Link>
    );
  });

  return (
    <Carousel
      ariaLabel="Featured banners"
      slideList={slideList}
      classNames={{ root: styles.root }}
    />
  );
}
