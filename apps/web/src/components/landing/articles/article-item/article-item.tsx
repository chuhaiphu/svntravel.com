import type { ArticleKind } from '@svntravel/contract';

import { GridItem } from '@/components/landing/_shared/grid/grid-item/grid-item';
import { EyeIcon } from '@/components/primitive/icon/eye-icon';
import { HeartIcon } from '@/components/primitive/icon/heart-icon';
import { LANDING_ARTICLES_PATH_BY_ARTICLE_KIND } from '@/constants/article-constants';
import type { ArticleListItem } from '@/interfaces/article-interfaces';

import styles from './article-item.module.css';

interface ArticleItemProps {
  kind: ArticleKind;
  article: ArticleListItem;
}

export function ArticleItem({ kind, article }: ArticleItemProps) {
  return (
    <GridItem
      href={`${LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/${article.slug}`}
      imageUrl={article.mainImageUrl}
      imageAlt={article.title}
      classNames={{
        root: styles.root,
        topSection: styles.topSection,
        bottomSection: styles.bottomSection,
      }}
    >
      <h3 className={styles.title}>{article.title}</h3>

      <div className={styles.meta}>
        <span className={styles.stat}>
          <HeartIcon className={styles.likesIcon} />
          {article.likes}
        </span>
        <span className={styles.stat}>
          <EyeIcon className={styles.viewsIcon} />
          {article.views}
        </span>
      </div>
    </GridItem>
  );
}
