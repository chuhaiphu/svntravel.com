import {
  BLOCK_POSITION,
  type PaginatedResponse,
  type TourCategoryResponse,
  type TourPublicResponse,
} from '@svntravel/contract';

import { AdditionalImageCarousel } from '@/components/landing/_shared/additional-image-carousel/additional-image-carousel';
import { CategoryIntro } from '@/components/landing/_shared/category-intro/category-intro';
import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { TourList } from '@/components/landing/tours/tour-list/tour-list';
import { VideoSection } from '@/components/primitive/video-section/video-section';
import { generateTourListItem } from '@/utils/generator/generate-tour-list-item';

import styles from './tour-category-page-content.module.css';

interface TourCategoryPageContentProps {
  tourCategory: TourCategoryResponse;
  tourPage: PaginatedResponse<TourPublicResponse>;
}

export function TourCategoryPageContent({
  tourCategory,
  tourPage,
}: TourCategoryPageContentProps) {
  const { video, gallery } = tourCategory.additionalMedia;
  const isImageAtTop = gallery?.position === BLOCK_POSITION.TOP;
  const isVideoAtTop = video?.position === BLOCK_POSITION.TOP;

  const additionalImageSection = gallery && (
    <div className={styles.media}>
      <AdditionalImageCarousel
        imageUrlList={gallery.imageUrls}
        title={tourCategory.title}
        sizes="(max-width: 1200px) 100vw, 1168px"
        isAboveFold={isImageAtTop}
      />
    </div>
  );

  const videoSection = video && (
    <div className={styles.media}>
      <VideoSection
        url={video.url}
        title={tourCategory.title}
        thumbnailUrl={video.thumbnailUrl}
        classNames={{ root: styles.video }}
      />
    </div>
  );

  return (
    <Container size="xl" classNames={{ root: styles.page }}>
      <PageHeading title={tourCategory.title}>
        {tourCategory.content && <CategoryIntro content={tourCategory.content} />}
      </PageHeading>

      {isImageAtTop && additionalImageSection}
      {isVideoAtTop && videoSection}

      <TourList
        tourCategoryId={tourCategory.id}
        initialTourPage={{
          items: tourPage.items.map(generateTourListItem),
          meta: tourPage.meta,
        }}
      />

      {!isVideoAtTop && videoSection}
      {!isImageAtTop && additionalImageSection}
    </Container>
  );
}
