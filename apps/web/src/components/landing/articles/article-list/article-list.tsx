'use client';

import type { ArticleKind } from '@svntravel/contract';

import { Grid } from '@/components/landing/_shared/grid/grid';
import { LoadMoreButton } from '@/components/landing/_shared/load-more-button/load-more-button';
import { ArticleItem } from '@/components/landing/articles/article-item/article-item';
import { ArticleKindPluralDisplay } from '@/constants/article-constants';
import { useLoadMore } from '@/hooks/use-load-more';
import type { ArticleListItem } from '@/interfaces/article-interfaces';

import styles from './article-list.module.css';

interface ArticleListProps {
  kind: ArticleKind;
  articleCategoryId?: string;
  firstArticleList: ArticleListItem[];
  articleCount: number;
}

export function ArticleList({
  kind,
  articleCategoryId,
  firstArticleList,
  articleCount,
}: ArticleListProps) {
  const { listRef, itemList, total, hasMore, isLoadingMore, loadMore } = useLoadMore({
    apiPath: '/api/articles',
    filter: { kind, articleCategoryId },
    firstItemList: firstArticleList,
    firstTotal: articleCount,
  });
  const kindLabel = ArticleKindPluralDisplay[kind].toLowerCase();

  if (itemList.length === 0) return <p className={styles.empty}>No {kindLabel} yet.</p>;

  return (
    <div>
      <Grid ref={listRef} classNames={{ root: styles.grid }}>
        {itemList.map((article) => (
          <ArticleItem key={article.id} kind={kind} article={article} />
        ))}
      </Grid>
      <LoadMoreButton
        hasMore={hasMore}
        isLoading={isLoadingMore}
        statusMessage={`Showing ${itemList.length} of ${total} ${kindLabel}.`}
        onClick={loadMore}
      />
    </div>
  );
}
