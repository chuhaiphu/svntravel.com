'use client';

import type { ArticleKind } from '@svntravel/contract';

import { Grid } from '@/components/landing/_shared/grid/grid';
import { LoadMoreButton } from '@/components/landing/_shared/load-more-button/load-more-button';
import { ArticleItem } from '@/components/landing/articles/article-item/article-item';
import { ArticleKindPluralDisplay } from '@/constants/article-constants';
import { useIncrementalFetch } from '@/hooks/use-incremental-fetch';
import type { ArticleListItem } from '@/interfaces/article-interfaces';

import styles from './article-list.module.css';

interface ArticleListProps {
  kind: ArticleKind;
  articleCategoryId?: string;
  initialArticleList: ArticleListItem[];
  articleCount: number;
}

export function ArticleList({
  kind,
  articleCategoryId,
  initialArticleList,
  articleCount,
}: ArticleListProps) {
  const { itemList, total, hasMore, isFetchingMore, fetchMore } = useIncrementalFetch({
    apiPath: '/api/articles',
    filter: { kind, articleCategoryId },
    initialItemList: initialArticleList,
    initialTotal: articleCount,
  });
  const kindLabel = ArticleKindPluralDisplay[kind].toLowerCase();

  if (itemList.length === 0) return <p className={styles.empty}>No {kindLabel} yet.</p>;

  return (
    <div>
      <Grid classNames={{ root: styles.grid }}>
        {itemList.map((article) => (
          <ArticleItem key={article.id} kind={kind} article={article} />
        ))}
      </Grid>
      <LoadMoreButton
        hasMore={hasMore}
        isLoading={isFetchingMore}
        statusMessage={`Showing ${itemList.length} of ${total} ${kindLabel}.`}
        onClick={fetchMore}
      />
    </div>
  );
}
