import type { ArticlePublicResponse } from '@svntravel/contract';

import type { ArticleListItem } from '@/interfaces/article-interfaces';

/**
 * @param article - An article of the public API,
 *   with its content, gallery, provinces and categories.
 * @returns Only the fields an article card shows or links with,
 *   so the browser does not download the content of every listed article.
 *
 * @example
 * generateArticleListItem(article);
 * // Returns {
 * //   id: 'ha-giang-travel-guide-uuid',
 * //   title: 'Ha Giang travel guide',
 * //   slug: 'ha-giang-travel-guide',
 * //   mainImageUrl: 'https://cms-media.svntravel.com/media/ha-giang.jpg',
 * //   views: 340,
 * //   likes: 18,
 * // }
 */
export function generateArticleListItem(article: ArticlePublicResponse): ArticleListItem {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    mainImageUrl: article.mainImageUrl,
    views: article.views,
    likes: article.likes,
  };
}
