import type { ArticleKind, ArticlePublicResponse } from '@svntravel/contract';

import { likeArticleActionPublic, unlikeArticleActionPublic } from '@/actions/article-actions';
import { getArticleLikeApiPublic } from '@/apis/article-apis';
import { CategoryLinkList } from '@/components/landing/_shared/category-link-list/category-link-list';
import { Container } from '@/components/landing/_shared/container/container';
import { DetailContent } from '@/components/landing/_shared/detail-content/detail-content';
import { DetailInfoBar } from '@/components/landing/_shared/detail-info-bar/detail-info-bar';
import { LikeSection } from '@/components/landing/_shared/like-section/like-section';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { IncrementArticleView } from '@/components/landing/articles/increment-article-view/increment-article-view';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { LANDING_ARTICLES_PATH_BY_ARTICLE_KIND } from '@/constants/article-constants';

import styles from './article-detail-page-content.module.css';

interface ArticleDetailPageContentProps {
  kind: ArticleKind;
  article: ArticlePublicResponse;
}

export function ArticleDetailPageContent({ kind, article }: ArticleDetailPageContentProps) {
  const articlesPath = LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[kind];

  return (
    <div className={styles.page}>
      <IncrementArticleView articleId={article.id} />

      <Container size="xl">
        <PageHeading title={article.title}>
          <CategoryLinkList
            categoriesPath={`${articlesPath}/categories`}
            categoryList={article.categories}
            classNames={{ root: styles.categoryLinkList }}
          />
        </PageHeading>
      </Container>

      <Container size="lg" classNames={{ root: styles.body }}>
        <DetailInfoBar
          url={`${SITE_BASE_URL}${articlesPath}/${article.slug}`}
          provinceList={article.provinces}
          views={article.views}
          likeSection={
            <LikeSection
              itemId={article.id}
              likes={article.likes}
              getLikeApi={getArticleLikeApiPublic}
              likeAction={likeArticleActionPublic}
              unlikeAction={unlikeArticleActionPublic}
            />
          }
        />
        <DetailContent
          title={article.title}
          content={article.content}
          mainImageUrl={article.mainImageUrl}
          additionalMedia={article.additionalMedia}
          classNames={{ root: styles.content, text: styles.text }}
        />
      </Container>
    </div>
  );
}
