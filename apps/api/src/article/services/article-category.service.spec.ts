import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  ARTICLE_KIND,
  BLOCK_POSITION,
  ERROR_RESOURCE,
  type ErrorViolation,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  ArticleCategoryCycleException,
  ArticleCategoryHasChildrenException,
  ArticleCategoryNotFoundException,
  ArticleCategorySlugTakenException,
} from '#src/_common/exceptions/article.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { ArticleCategoryService } from './article-category.service.js';
import type { ArticleCategoryPayload } from '../repositories/article-category.payload.js';
import type { ArticleCategoryRepository } from '../repositories/article-category.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const MEDIA_BASE_URL = 'https://cms-media.svntravel.com/';
const STORED_MEDIA_KEY = 'ha-long-bay.jpg';

const buildArticleCategory = (
  articleCategoryId: string,
  articleCategoryField: Partial<ArticleCategoryPayload> = {},
): ArticleCategoryPayload => ({
  id: articleCategoryId,
  kind: ARTICLE_KIND.TOPIC,
  title: 'Travel tips',
  slug: articleCategoryId,
  position: 0,
  content: null,
  parentId: null,
  mainImageKey: null,
  additionalMedia: {},
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...articleCategoryField,
});

const PARENT_CATEGORY = buildArticleCategory('travel-tips', { mainImageKey: STORED_MEDIA_KEY });
const CHILD_CATEGORY = buildArticleCategory('packing', {
  title: 'Packing',
  parentId: 'travel-tips',
});

const CHILD_VIOLATION: ErrorViolation = {
  resource: ERROR_RESOURCE.TOPIC_CATEGORY,
  id: 'packing',
  name: 'Packing',
};

interface ServiceOption {
  takenSlugList?: string[];
  hasSlugConflict?: boolean;
}

function createService({ takenSlugList = [], hasSlugConflict = false }: ServiceOption = {}) {
  const categoryList = [PARENT_CATEGORY, CHILD_CATEGORY];
  const writeList: string[] = [];

  const articleCategoryRepository = {
    findAll: () => Promise.resolve(categoryList),
    findDetail: (articleCategoryId: string) =>
      Promise.resolve(
        categoryList.find((category) => category.id === articleCategoryId) ?? null,
      ),
    findDetailBySlug: (_kind: string, slug: string) =>
      Promise.resolve(categoryList.find((category) => category.slug === slug) ?? null),
    isSlugTaken: (_kind: string, slug: string) => Promise.resolve(takenSlugList.includes(slug)),
    findMaxPosition: () => Promise.resolve(0),
    findAllLinks: () =>
      Promise.resolve(categoryList.map(({ id, parentId }) => ({ id, parentId }))),
    create: (
      articleCategoryInput: Partial<ArticleCategoryPayload> & { slug: string },
      parentId: string | null,
      position: number,
    ) => {
      if (hasSlugConflict) return Promise.reject(new UniqueConstraintViolationError());
      writeList.push(`create ${articleCategoryInput.slug}`);
      return Promise.resolve(
        buildArticleCategory(articleCategoryInput.slug, {
          ...articleCategoryInput,
          parentId,
          position,
        }),
      );
    },
    update: (
      articleCategoryId: string,
      articleCategoryInput: Partial<ArticleCategoryPayload>,
    ) => {
      writeList.push(`update ${articleCategoryId}`);
      return Promise.resolve(buildArticleCategory(articleCategoryId, articleCategoryInput));
    },
    move: (articleCategoryId: string, parentId: string | null, position: number) => {
      writeList.push(`move ${articleCategoryId} under ${parentId} at ${position}`);
      return Promise.resolve();
    },
    remove: (articleCategoryId: string) => {
      writeList.push(`remove ${articleCategoryId}`);
      return Promise.resolve();
    },
    countChildren: (articleCategoryId: string) =>
      Promise.resolve(
        categoryList.filter((category) => category.parentId === articleCategoryId).length,
      ),
    findChildren: () => Promise.resolve([CHILD_VIOLATION]),
  } as unknown as ArticleCategoryRepository;

  const mediaRepository = {
    findExistingKeys: (mediaKeyList: string[]) =>
      Promise.resolve(mediaKeyList.filter((mediaKey) => mediaKey === STORED_MEDIA_KEY)),
  } as unknown as MediaRepository;

  const storageService = {
    getPublicUrl: (key: string) => `${MEDIA_BASE_URL}${key}`,
    getKeyFromPublicUrl: (publicUrl: string) =>
      publicUrl.startsWith(MEDIA_BASE_URL) ? publicUrl.slice(MEDIA_BASE_URL.length) : null,
  } as unknown as StorageService;

  const articleCategoryService = new ArticleCategoryService(
    articleCategoryRepository,
    { run: <T>(work: () => Promise<T>) => work() },
    mediaRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    storageService,
  );

  return { articleCategoryService, writeList };
}

describe('ArticleCategoryService.findPublicList', () => {
  it('returns every category of the kind with public image URLs', async () => {
    const { articleCategoryService } = createService();

    const articleCategoryList = await articleCategoryService.findPublicList(ARTICLE_KIND.TOPIC);

    expect(articleCategoryList.map((articleCategory) => articleCategory.id)).toEqual([
      'travel-tips',
      'packing',
    ]);
    expect(articleCategoryList[0].mainImageUrl).toBe(`${MEDIA_BASE_URL}${STORED_MEDIA_KEY}`);
  });
});

describe('ArticleCategoryService.findPublicDetailBySlug', () => {
  it('returns the category with that slug', async () => {
    const { articleCategoryService } = createService();

    await expect(
      articleCategoryService.findPublicDetailBySlug(ARTICLE_KIND.TOPIC, 'packing'),
    ).resolves.toMatchObject({ id: 'packing', parentId: 'travel-tips' });
  });

  it('answers ARTICLE_CATEGORY_NOT_FOUND for a slug no category has', async () => {
    const { articleCategoryService } = createService();

    await expect(
      articleCategoryService.findPublicDetailBySlug(ARTICLE_KIND.TOPIC, 'colouring'),
    ).rejects.toBeInstanceOf(ArticleCategoryNotFoundException);
  });
});

describe('ArticleCategoryService.create', () => {
  it('gives a title whose slug is taken the next free slug', async () => {
    const { articleCategoryService, writeList } = createService({ takenSlugList: ['styling'] });

    const articleCategory = await articleCategoryService.create(ACTOR, {
      title: 'Styling',
      kind: ARTICLE_KIND.TOPIC,
    });

    expect(articleCategory.slug).toBe('styling-2');
    expect(writeList).toEqual(['create styling-2']);
  });

  it('answers ARTICLE_CATEGORY_SLUG_TAKEN when another write takes the slug first', async () => {
    const { articleCategoryService } = createService({ hasSlugConflict: true });

    await expect(
      articleCategoryService.create(ACTOR, {
        title: 'Styling',
        kind: ARTICLE_KIND.TOPIC,
        slug: 'styling',
      }),
    ).rejects.toBeInstanceOf(ArticleCategorySlugTakenException);
  });

  it('answers MEDIA_NOT_FOUND for an image the library does not hold, and writes nothing', async () => {
    const { articleCategoryService, writeList } = createService();

    await expect(
      articleCategoryService.create(ACTOR, {
        title: 'Styling',
        kind: ARTICLE_KIND.TOPIC,
        mainImageUrl: `${MEDIA_BASE_URL}missing.jpg`,
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(writeList).toEqual([]);
  });
});

describe('ArticleCategoryService.update', () => {
  it('moves a category to the top level, after the last one there', async () => {
    const { articleCategoryService, writeList } = createService();

    await articleCategoryService.update('packing', ACTOR, { parentId: null });

    expect(writeList).toEqual(['move packing under null at 1', 'update packing']);
  });

  it('answers ARTICLE_CATEGORY_CYCLE for a move under its own descendant, and writes nothing', async () => {
    const { articleCategoryService, writeList } = createService();

    await expect(
      articleCategoryService.update('travel-tips', ACTOR, { parentId: 'packing' }),
    ).rejects.toBeInstanceOf(ArticleCategoryCycleException);
    expect(writeList).toEqual([]);
  });

  it('answers MEDIA_NOT_FOUND for a gallery image the library does not hold, and writes nothing', async () => {
    const { articleCategoryService, writeList } = createService();

    await expect(
      articleCategoryService.update('packing', ACTOR, {
        additionalMedia: {
          gallery: {
            imageUrls: [`${MEDIA_BASE_URL}missing.jpg`],
            position: BLOCK_POSITION.TOP,
          },
        },
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(writeList).toEqual([]);
  });
});

describe('ArticleCategoryService.remove', () => {
  it('removes a category with no sub-category', async () => {
    const { articleCategoryService, writeList } = createService();

    await articleCategoryService.remove('packing', ACTOR);

    expect(writeList).toEqual(['remove packing']);
  });

  it('answers ARTICLE_CATEGORY_HAS_CHILDREN naming the sub-category, and removes nothing', async () => {
    const { articleCategoryService, writeList } = createService();

    const error = await articleCategoryService
      .remove('travel-tips', ACTOR)
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ArticleCategoryHasChildrenException);
    expect((error as ArticleCategoryHasChildrenException).getResponse()).toMatchObject({
      errorDetail: { violationList: [CHILD_VIOLATION], violationTotal: 1 },
    });
    expect(writeList).toEqual([]);
  });
});
