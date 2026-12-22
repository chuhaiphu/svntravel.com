import { describe, expect, it } from '@jest/globals';
import {
  ARTICLE_KIND,
  BLOCK_POSITION,
  PROVINCE,
  VISIBILITY,
  type ArticlePublicResponse,
} from '@svntravel/contract';

import { generateArticleListItem } from './generate-article-list-item';

const MAIN_IMAGE_URL = 'https://cms-media.svntravel.com/media/ha-giang.jpg';

const ARTICLE: ArticlePublicResponse = {
  id: 'ha-giang-travel-guide-uuid',
  kind: ARTICLE_KIND.BLOG,
  title: 'Ha Giang travel guide',
  slug: 'ha-giang-travel-guide',
  mainImageUrl: MAIN_IMAGE_URL,
  additionalMedia: { gallery: { imageUrls: [MAIN_IMAGE_URL], position: BLOCK_POSITION.TOP } },
  visibility: VISIBILITY.PUBLIC,
  views: 340,
  likes: 18,
  content: { type: 'doc', content: [{ type: 'paragraph', attrs: { textAlign: null } }] },
  provinces: [PROVINCE.TUYEN_QUANG],
  categories: [
    { id: 'travel-tips-uuid', title: 'Travel tips', slug: 'travel-tips', position: 0 },
  ],
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
};

describe('generateArticleListItem', () => {
  it('keeps only the fields of an article card', () => {
    expect(generateArticleListItem(ARTICLE)).toStrictEqual({
      id: 'ha-giang-travel-guide-uuid',
      title: 'Ha Giang travel guide',
      slug: 'ha-giang-travel-guide',
      mainImageUrl: MAIN_IMAGE_URL,
      views: 340,
      likes: 18,
    });
  });
});
