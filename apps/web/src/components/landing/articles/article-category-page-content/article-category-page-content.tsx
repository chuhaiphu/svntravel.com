import {
  BLOCK_POSITION,
  type ArticleCategoryResponse,
  type ArticleKind,
  type ArticlePublicResponse,
  type PaginatedResponse,
} from '@svntravel/contract';

import { AdditionalImageCarousel } from '@/components/landing/_shared/additional-image-carousel/additional-image-carousel';
import { CategoryIntro } from '@/components/landing/_shared/category-intro/category-intro';
import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { ArticleList } from '@/components/landing/articles/article-list/article-list';
import { VideoSection } from '@/components/primitive/video-section/video-section';
import { generateArticleListItem } from '@/utils/generator/generate-article-list-item';

import styles from './article-category-page-content.module.css';

interface ArticleCategoryPageContentProps {
  kind: ArticleKind;
  articleCategory: ArticleCategoryResponse;
  articlePage: PaginatedResponse<ArticlePublicResponse>;
}

export function ArticleCategoryPageContent({
  kind,
  articleCategory,
  articlePage,
}: ArticleCategoryPageContentProps) {
  const { video, gallery } = articleCategory.additionalMedia;
  const isImageAtTop = gallery?.position === BLOCK_POSITION.TOP;
  const isVideoAtTop = video?.position === BLOCK_POSITION.TOP;

  const additionalImageSection = gallery && (
    <div className={styles.media}>
      <AdditionalImageCarousel
        imageUrlList={gallery.imageUrls}
        title={articleCategory.title}
        sizes="(max-width: 1200px) 100vw, 1168px"
        isAboveFold={isImageAtTop}
      />
    </div>
  );

  const videoSection = video && (
    <div className={styles.media}>
      <VideoSection
        url={video.url}
        title={articleCategory.title}
        thumbnailUrl={video.thumbnailUrl}
        classNames={{ root: styles.video }}
      />
    </div>
  );

  return (
    <Container size="xl" classNames={{ root: styles.page }}>
      <PageHeading title={articleCategory.title}>
        {articleCategory.content && <CategoryIntro content={articleCategory.content} />}
      </PageHeading>

      {isImageAtTop && additionalImageSection}
      {isVideoAtTop && videoSection}

      <ArticleList
        kind={kind}
        articleCategoryId={articleCategory.id}
        initialArticlePage={{
          items: articlePage.items.map(generateArticleListItem),
          meta: articlePage.meta,
        }}
      />

      {!isVideoAtTop && videoSection}
      {!isImageAtTop && additionalImageSection}
    </Container>
  );
}
