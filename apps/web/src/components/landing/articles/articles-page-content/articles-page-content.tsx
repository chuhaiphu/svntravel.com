import type {
  ArticleCategoryResponse,
  ArticleKind,
  ArticlePublicResponse,
  PaginatedResponse,
} from '@svntravel/contract';

import { CategoryNav } from '@/components/landing/_shared/category-nav/category-nav';
import { Container } from '@/components/landing/_shared/container/container';
import { PageHeading } from '@/components/landing/_shared/page-heading/page-heading';
import { ArticleList } from '@/components/landing/articles/article-list/article-list';
import {
  ArticleKindDisplay,
  ArticleKindPluralDisplay,
  LANDING_ARTICLES_PATH_BY_ARTICLE_KIND,
} from '@/constants/article-constants';
import { generateArticleListItem } from '@/utils/generator/generate-article-list-item';

import styles from './articles-page-content.module.css';

interface ArticlesPageContentProps {
  kind: ArticleKind;
  articleCategoryList: ArticleCategoryResponse[];
  articlePage: PaginatedResponse<ArticlePublicResponse>;
}

export function ArticlesPageContent({
  kind,
  articleCategoryList,
  articlePage,
}: ArticlesPageContentProps) {
  const topLevelArticleCategoryList = articleCategoryList.filter(
    (articleCategory) => articleCategory.parentId === null,
  );

  return (
    <Container size="xl" classNames={{ root: styles.page }}>
      <PageHeading title={ArticleKindPluralDisplay[kind]}>
        <CategoryNav
          ariaLabel={`${ArticleKindDisplay[kind]} categories`}
          categoriesPath={`${LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/categories`}
          categoryList={topLevelArticleCategoryList}
          classNames={{ root: styles.nav }}
        />
      </PageHeading>

      <ArticleList
        kind={kind}
        initialArticlePage={{
          items: articlePage.items.map(generateArticleListItem),
          meta: articlePage.meta,
        }}
      />
    </Container>
  );
}
