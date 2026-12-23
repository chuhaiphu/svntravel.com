import Image from 'next/image';

import { Carousel } from '@/components/primitive/carousel/carousel';
import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';

import styles from './additional-image-carousel.module.css';

interface AdditionalImageCarouselProps {
  imageUrlList: string[];
  title: string;
  isAboveFold: boolean;
}

export function AdditionalImageCarousel({
  imageUrlList,
  title,
  isAboveFold,
}: AdditionalImageCarouselProps) {
  const slideList = imageUrlList.map((imageUrl, index) => (
    <Image
      key={index}
      src={imageUrl}
      alt={`${title}, photo ${index + 1}`}
      fill
      sizes="(max-width: 1200px) 100vw, 1168px"
      loading={isAboveFold && index === 0 ? 'eager' : undefined}
      fetchPriority={index === 0 ? undefined : 'low'}
      placeholder={IMAGE_SKELETON_PLACEHOLDER}
      className={styles.image}
    />
  ));

  return (
    <Carousel
      ariaLabel={`Photos: ${title}`}
      slideList={slideList}
      classNames={{ root: styles.root }}
    />
  );
}
