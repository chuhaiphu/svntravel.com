import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  ARTICLE_KIND,
  BLOCK_POSITION,
  VISIBILITY,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { ArticleNotFoundException } from '#src/_common/exceptions/article.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import { UserNotFoundException } from '#src/_common/exceptions/user.exception.js';
import { generateCalendarDate } from '#src/_common/utils/generator/string-generator/generate-calendar-date.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { MediaRepository } from '#src/media/repositories/media.repository.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { AuthorPayload, UserStatePayload } from '#src/user/repositories/user.payload.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { ArticleService } from './article.service.js';
import type { ArticleCategoryRepository } from '../repositories/article-category.repository.js';
import type { ArticlePayload } from '../repositories/article.payload.js';
import type { ArticleRepository } from '../repositories/article.repository.js';

const ARTICLE_ID = 'article-uuid';
const IP_ADDRESS = '203.0.113.7';
const VIEWS = 42;
const VISITOR_ID = '6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f';
const LIKES = 7;
const MEDIA_BASE_URL = 'https://cms-media.svntravel.com/';

interface CreateViewCall {
  articleId: string;
  ipAddress: string;
  viewedAt: Date;
  viewDate: string;
}

interface LikeCall {
  method: 'createLike' | 'removeLike';
  articleId: string;
  visitorId: string;
}

function createService(visibility: Visibility | null, hasLiked = false) {
  const createViewCallList: CreateViewCall[] = [];
  const likeCallList: LikeCall[] = [];

  const articleRepository = {
    findDetail: () =>
      Promise.resolve(
        visibility === null
          ? null
          : ({ id: ARTICLE_ID, visibility, likes: LIKES } as ArticlePayload),
      ),
    createView: (articleId: string, ipAddress: string, viewedAt: Date, viewDate: string) => {
      createViewCallList.push({ articleId, ipAddress, viewedAt, viewDate });
      return Promise.resolve(VIEWS);
    },
    hasLiked: () => Promise.resolve(hasLiked),
    createLike: (articleId: string, visitorId: string) => {
      likeCallList.push({ method: 'createLike', articleId, visitorId });
      return Promise.resolve(LIKES + 1);
    },
    removeLike: (articleId: string, visitorId: string) => {
      likeCallList.push({ method: 'removeLike', articleId, visitorId });
      return Promise.resolve(LIKES - 1);
    },
  } as unknown as ArticleRepository;

  const transactionService = { run: <T>(work: () => Promise<T>) => work() };

  const articleService = new ArticleService(
    articleRepository,
    {} as ArticleCategoryRepository,
    transactionService,
    {} as MediaRepository,
    {} as UserRepository,
    {} as StorageService,
  );

  return { articleService, createViewCallList, likeCallList };
}

describe('ArticleService.registerView', () => {
  it('stamps the view on the server and labels it with the day of that same instant', async () => {
    const { articleService, createViewCallList } = createService(VISIBILITY.PUBLIC);

    const viewResponse = await articleService.registerView(ARTICLE_ID, IP_ADDRESS);

    expect(viewResponse).toEqual({ views: VIEWS });
    expect(createViewCallList).toHaveLength(1);
    const [{ articleId, ipAddress, viewedAt, viewDate }] = createViewCallList;
    expect(articleId).toBe(ARTICLE_ID);
    expect(ipAddress).toBe(IP_ADDRESS);
    expect(viewDate).toBe(generateCalendarDate(viewedAt));
  });

  it('answers ARTICLE_NOT_FOUND for a private article and writes nothing', async () => {
    const { articleService, createViewCallList } = createService(VISIBILITY.PRIVATE);

    await expect(articleService.registerView(ARTICLE_ID, IP_ADDRESS)).rejects.toBeInstanceOf(
      ArticleNotFoundException,
    );
    expect(createViewCallList).toHaveLength(0);
  });

  it('answers ARTICLE_NOT_FOUND for a missing article and writes nothing', async () => {
    const { articleService, createViewCallList } = createService(null);

    await expect(articleService.registerView(ARTICLE_ID, IP_ADDRESS)).rejects.toBeInstanceOf(
      ArticleNotFoundException,
    );
    expect(createViewCallList).toHaveLength(0);
  });
});

describe('ArticleService.findLike', () => {
  it.each([true, false])('reports liked %p with the article like count', async (hasLiked) => {
    const { articleService, likeCallList } = createService(VISIBILITY.PUBLIC, hasLiked);

    await expect(articleService.findLike(ARTICLE_ID, VISITOR_ID)).resolves.toEqual({
      liked: hasLiked,
      likes: LIKES,
    });
    expect(likeCallList).toHaveLength(0);
  });

  it('answers ARTICLE_NOT_FOUND for a private article', async () => {
    const { articleService } = createService(VISIBILITY.PRIVATE);

    await expect(articleService.findLike(ARTICLE_ID, VISITOR_ID)).rejects.toBeInstanceOf(
      ArticleNotFoundException,
    );
  });
});

describe('ArticleService.like', () => {
  it('records the like for the visitor and returns the new count as liked', async () => {
    const { articleService, likeCallList } = createService(VISIBILITY.PUBLIC);

    await expect(articleService.like(ARTICLE_ID, VISITOR_ID)).resolves.toEqual({
      liked: true,
      likes: LIKES + 1,
    });
    expect(likeCallList).toEqual([
      { method: 'createLike', articleId: ARTICLE_ID, visitorId: VISITOR_ID },
    ]);
  });

  it.each([VISIBILITY.PRIVATE, null])(
    'answers ARTICLE_NOT_FOUND for visibility %p and writes nothing',
    async (visibility) => {
      const { articleService, likeCallList } = createService(visibility);

      await expect(articleService.like(ARTICLE_ID, VISITOR_ID)).rejects.toBeInstanceOf(
        ArticleNotFoundException,
      );
      expect(likeCallList).toHaveLength(0);
    },
  );
});

describe('ArticleService.unlike', () => {
  it('removes the like of the visitor and returns the new count as not liked', async () => {
    const { articleService, likeCallList } = createService(VISIBILITY.PUBLIC);

    await expect(articleService.unlike(ARTICLE_ID, VISITOR_ID)).resolves.toEqual({
      liked: false,
      likes: LIKES - 1,
    });
    expect(likeCallList).toEqual([
      { method: 'removeLike', articleId: ARTICLE_ID, visitorId: VISITOR_ID },
    ]);
  });

  it('answers ARTICLE_NOT_FOUND for a private article and writes nothing', async () => {
    const { articleService, likeCallList } = createService(VISIBILITY.PRIVATE);

    await expect(articleService.unlike(ARTICLE_ID, VISITOR_ID)).rejects.toBeInstanceOf(
      ArticleNotFoundException,
    );
    expect(likeCallList).toHaveLength(0);
  });
});

describe('ArticleService.update', () => {
  const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
  const AUTHOR_ID = 'author-uuid';

  const buildUpdateService = (isAuthorFound: boolean, author: AuthorPayload | null = null) => {
    const updateInputList: unknown[] = [];
    const authorLookupList: string[] = [];
    const article = {
      id: ARTICLE_ID,
      kind: ARTICLE_KIND.TOPIC,
      title: 'Travel tips',
      slug: 'travel-tips',
      mainImageKey: null,
      additionalMedia: {},
      visibility: VISIBILITY.PUBLIC,
      views: VIEWS,
      likes: LIKES,
      content: null,
      provinces: [],
      author,
      categories: [],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    } satisfies ArticlePayload;

    const articleRepository = {
      findDetail: () => Promise.resolve(article),
      update: (_articleId: string, updateInput: unknown) => {
        updateInputList.push(updateInput);
        return Promise.resolve(article);
      },
    } as unknown as ArticleRepository;
    const userRepository = {
      findState: (userId: string) => {
        authorLookupList.push(userId);
        return Promise.resolve(isAuthorFound ? ({ id: userId } as UserStatePayload) : null);
      },
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository;

    const articleService = new ArticleService(
      articleRepository,
      {} as ArticleCategoryRepository,
      { run: <T>(work: () => Promise<T>) => work() },
      { findExistingKeys: () => Promise.resolve([]) } as unknown as MediaRepository,
      userRepository,
      {
        getPublicUrl: (key: string) => `${MEDIA_BASE_URL}${key}`,
        getKeyFromPublicUrl: (publicUrl: string) =>
          publicUrl.startsWith(MEDIA_BASE_URL) ? publicUrl.slice(MEDIA_BASE_URL.length) : null,
      } as unknown as StorageService,
    );

    return { articleService, updateInputList, authorLookupList };
  };

  it('writes an author who has an account', async () => {
    const { articleService, updateInputList, authorLookupList } = buildUpdateService(true);

    await articleService.update(ARTICLE_ID, ACTOR, { authorUserId: AUTHOR_ID });

    expect(authorLookupList).toEqual([AUTHOR_ID]);
    expect(updateInputList).toEqual([{ authorUserId: AUTHOR_ID }]);
  });

  it('answers USER_NOT_FOUND for an author with no account, and writes nothing', async () => {
    const { articleService, updateInputList } = buildUpdateService(false);

    await expect(
      articleService.update(ARTICLE_ID, ACTOR, { authorUserId: AUTHOR_ID }),
    ).rejects.toBeInstanceOf(UserNotFoundException);
    expect(updateInputList).toEqual([]);
  });

  it('skips the lookup when the request names the current author', async () => {
    const { articleService, updateInputList, authorLookupList } = buildUpdateService(false, {
      id: AUTHOR_ID,
      email: 'author@svntravel.com',
      fullName: null,
    });

    await articleService.update(ARTICLE_ID, ACTOR, { authorUserId: AUTHOR_ID });

    expect(authorLookupList).toEqual([]);
    expect(updateInputList).toEqual([{ authorUserId: AUTHOR_ID }]);
  });

  it('leaves the author alone when the request names none', async () => {
    const { articleService, updateInputList, authorLookupList } = buildUpdateService(false);

    await articleService.update(ARTICLE_ID, ACTOR, { title: 'Travel tips for Sa Pa' });

    expect(authorLookupList).toEqual([]);
    expect(updateInputList).toEqual([{ title: 'Travel tips for Sa Pa' }]);
  });

  it('answers MEDIA_NOT_FOUND for a gallery image the library does not hold, and writes nothing', async () => {
    const { articleService, updateInputList } = buildUpdateService(true);

    await expect(
      articleService.update(ARTICLE_ID, ACTOR, {
        additionalMedia: {
          gallery: {
            imageUrls: [`${MEDIA_BASE_URL}missing.jpg`],
            position: BLOCK_POSITION.TOP,
          },
        },
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(updateInputList).toEqual([]);
  });
});
