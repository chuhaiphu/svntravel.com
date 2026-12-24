import {
  BLOCK_POSITION,
  type AdditionalMedia,
  type RichTextDocument,
} from '@svntravel/contract';
import type { ReactNode } from 'react';

import { AdditionalImageCarousel } from '@/components/landing/_shared/additional-image-carousel/additional-image-carousel';
import { RichText } from '@/components/primitive/rich-text/rich-text';
import { VideoSection } from '@/components/primitive/video-section/video-section';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './detail-content.module.css';

const IMAGE_SIZES = '(max-width: 992px) 100vw, 960px';

export interface DetailContentClassNames {
  root?: string;
  text?: string;
}

interface DetailContentProps {
  title: string;
  content: RichTextDocument | null;
  mainImageUrl: string | null;
  additionalMedia: AdditionalMedia;
  children?: ReactNode;
  classNames?: DetailContentClassNames;
}

export function DetailContent({
  title,
  content,
  mainImageUrl,
  additionalMedia,
  children,
  classNames,
}: DetailContentProps) {
  const { video, gallery } = additionalMedia;
  const isImageAtTop = gallery?.position === BLOCK_POSITION.TOP;
  const isVideoAtTop = video?.position === BLOCK_POSITION.TOP;
  const isMainImageAtTop = !isImageAtTop && !isVideoAtTop;

  const additionalImageSection = gallery && (
    <div className={styles.image}>
      <AdditionalImageCarousel
        imageUrlList={gallery.imageUrls}
        title={title}
        sizes={IMAGE_SIZES}
        isAboveFold={isImageAtTop}
      />
    </div>
  );

  const mainImageSection = mainImageUrl && (
    <div className={styles.image}>
      <AdditionalImageCarousel
        imageUrlList={[mainImageUrl]}
        title={title}
        sizes={IMAGE_SIZES}
        isAboveFold
      />
    </div>
  );

  const videoSection = video && (
    <VideoSection
      url={video.url}
      title={title}
      thumbnailUrl={video.thumbnailUrl}
      classNames={{ root: styles.video }}
    />
  );

  return (
    <div className={generateClassNames(classNames?.root, styles.detailContent)}>
      {isImageAtTop && additionalImageSection}
      {isVideoAtTop && videoSection}
      {isMainImageAtTop && mainImageSection}

      {content && (
        <RichText
          document={content}
          classNames={{ root: generateClassNames(classNames?.text, styles.text) }}
        />
      )}
      {children}

      {!isVideoAtTop && videoSection}
      {!isImageAtTop && additionalImageSection}
    </div>
  );
}
