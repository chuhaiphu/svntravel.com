import { describe, expect, it } from '@jest/globals';
import {
  ACTOR_KIND,
  BLOCK_POSITION,
  PAGE_SIZE_DEFAULT,
  PAGE_TYPE,
  VISIBILITY,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  PageNotFoundException,
  PageSlugTakenException,
} from '#src/_common/exceptions/page.exception.js';
import { UserNotFoundException } from '#src/_common/exceptions/user.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import type { StorageService } from '#src/storage/storage.service.js';
import type { UserStatePayload } from '#src/user/repositories/user.payload.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import { PageService } from './page.service.js';
import type { PagePayload } from './repositories/page.payload.js';
import type { PageRepository } from './repositories/page.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const SUPER_ADMIN_ACTOR: Actor = {
  kind: ACTOR_KIND.OPERATOR,
  operatorId: 'operator-uuid',
  isSuperAdmin: true,
};
const AUTHOR_ID = 'author-uuid';
const MEDIA_BASE_URL = 'https://cms-media.svntravel.com/';
const STORED_MEDIA_KEY = 'ha-long-bay.jpg';

const buildPage = (pageId: string, pageField: Partial<PagePayload> = {}): PagePayload => ({
  id: pageId,
  title: 'About us',
  type: PAGE_TYPE.LANDING,
  slug: pageId,
  content: null,
  visibility: VISIBILITY.PUBLIC,
  mainImageKey: STORED_MEDIA_KEY,
  additionalMedia: {},
  author: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...pageField,
});

const ABOUT_PAGE = buildPage('gioi-thieu');

interface ServiceOption {
  hasSlugConflict?: boolean;
  isAuthorFound?: boolean;
}

function createService({ hasSlugConflict = false, isAuthorFound = true }: ServiceOption = {}) {
  const pageList = [ABOUT_PAGE];
  const writeList: string[] = [];

  const pageRepository = {
    count: () => Promise.resolve(pageList.length),
    findAll: () => Promise.resolve(pageList),
    findDetail: (pageId: string) =>
      Promise.resolve(pageList.find((page) => page.id === pageId) ?? null),
    findDetailBySlug: (slug: string) =>
      Promise.resolve(pageList.find((page) => page.slug === slug) ?? null),
    isSlugTaken: (slug: string) => Promise.resolve(pageList.some((page) => page.slug === slug)),
    create: (
      pageInput: Partial<PagePayload> & { slug: string },
      authorUserId: string | null,
    ) => {
      if (hasSlugConflict) return Promise.reject(new UniqueConstraintViolationError());
      writeList.push(`create ${pageInput.slug} by ${authorUserId}`);
      return Promise.resolve(buildPage(pageInput.slug, pageInput));
    },
    update: (pageId: string, pageInput: Partial<PagePayload>) => {
      writeList.push(`update ${pageId}`);
      return Promise.resolve(buildPage(pageId, pageInput));
    },
    remove: (pageId: string) => {
      writeList.push(`remove ${pageId}`);
      return Promise.resolve();
    },
  } as unknown as PageRepository;

  const userRepository = {
    findState: (userId: string) =>
      Promise.resolve(isAuthorFound ? ({ id: userId } as UserStatePayload) : null),
    findGrantedPermissionCells: () =>
      Promise.resolve([
        { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
      ]),
  } as unknown as UserRepository;

  const pageService = new PageService(
    pageRepository,
    {
      findExistingKeys: (mediaKeyList: string[]) =>
        Promise.resolve(mediaKeyList.filter((mediaKey) => mediaKey === STORED_MEDIA_KEY)),
    } as unknown as MediaRepository,
    userRepository,
    {
      getPublicUrl: (key: string) => `${MEDIA_BASE_URL}${key}`,
      getKeyFromPublicUrl: (publicUrl: string) =>
        publicUrl.startsWith(MEDIA_BASE_URL) ? publicUrl.slice(MEDIA_BASE_URL.length) : null,
    } as unknown as StorageService,
  );

  return { pageService, writeList };
}

describe('PageService.findPublicList', () => {
  it('returns the public pages with public image URLs and the page count', async () => {
    const { pageService } = createService();

    const pagePage = await pageService.findPublicList({});

    expect(pagePage.items.map((page) => page.mainImageUrl)).toEqual([
      `${MEDIA_BASE_URL}${STORED_MEDIA_KEY}`,
    ]);
    expect(pagePage.meta).toEqual({
      page: 1,
      limit: PAGE_SIZE_DEFAULT,
      total: 1,
      totalPages: 1,
    });
  });
});

describe('PageService.findPublicDetailBySlug', () => {
  it('returns the page with that slug', async () => {
    const { pageService } = createService();

    await expect(pageService.findPublicDetailBySlug('gioi-thieu')).resolves.toMatchObject({
      id: 'gioi-thieu',
    });
  });

  it('answers PAGE_NOT_FOUND for a slug no page has', async () => {
    const { pageService } = createService();

    await expect(pageService.findPublicDetailBySlug('bang-gia')).rejects.toBeInstanceOf(
      PageNotFoundException,
    );
  });
});

describe('PageService.findAll', () => {
  it('returns every page with its author', async () => {
    const { pageService } = createService();

    const pagePage = await pageService.findAll(ACTOR, {});

    expect(pagePage.items).toMatchObject([{ id: 'gioi-thieu', author: null }]);
  });
});

describe('PageService.findOne', () => {
  it('returns the page', async () => {
    const { pageService } = createService();

    await expect(pageService.findOne('gioi-thieu', ACTOR)).resolves.toMatchObject({
      id: 'gioi-thieu',
      author: null,
    });
  });
});

describe('PageService.create', () => {
  it('gives a title whose slug is taken the next free slug, written by the caller', async () => {
    const { pageService, writeList } = createService();

    const page = await pageService.create(ACTOR, { title: 'Giới thiệu' });

    expect(page.slug).toBe('gioi-thieu-2');
    expect(writeList).toEqual(['create gioi-thieu-2 by actor-uuid']);
  });

  // A page lives at /<slug>, so its slug skips the first segment of every landing path.
  it.each([
    ['Tours', 'tours-2'],
    ['Custom tour', 'custom-tour-2'],
  ])('gives the title %s the slug %s, past the landing path', async (title, slug) => {
    const { pageService, writeList } = createService();

    const page = await pageService.create(ACTOR, { title });

    expect(page.slug).toBe(slug);
    expect(writeList).toEqual([`create ${slug} by actor-uuid`]);
  });

  it('leaves the author empty for a page the Super Admin writes', async () => {
    const { pageService, writeList } = createService();

    await pageService.create(SUPER_ADMIN_ACTOR, { title: 'Bảng giá' });

    expect(writeList).toEqual(['create bang-gia by null']);
  });

  it('answers PAGE_SLUG_TAKEN when another write takes the slug first', async () => {
    const { pageService } = createService({ hasSlugConflict: true });

    await expect(
      pageService.create(ACTOR, { title: 'Bảng giá', slug: 'bang-gia' }),
    ).rejects.toBeInstanceOf(PageSlugTakenException);
  });

  it('answers MEDIA_NOT_FOUND for an image the library does not hold, and writes nothing', async () => {
    const { pageService, writeList } = createService();

    await expect(
      pageService.create(ACTOR, {
        title: 'Bảng giá',
        mainImageUrl: `${MEDIA_BASE_URL}missing.jpg`,
      }),
    ).rejects.toBeInstanceOf(MediaNotFoundException);
    expect(writeList).toEqual([]);
  });
});

describe('PageService.update', () => {
  it('writes an author who has an account', async () => {
    const { pageService, writeList } = createService();

    await pageService.update('gioi-thieu', ACTOR, { authorUserId: AUTHOR_ID });

    expect(writeList).toEqual(['update gioi-thieu']);
  });

  it('answers USER_NOT_FOUND for an author with no account, and writes nothing', async () => {
    const { pageService, writeList } = createService({ isAuthorFound: false });

    await expect(
      pageService.update('gioi-thieu', ACTOR, { authorUserId: AUTHOR_ID }),
    ).rejects.toBeInstanceOf(UserNotFoundException);
    expect(writeList).toEqual([]);
  });

  it('answers MEDIA_NOT_FOUND for a gallery image the library does not hold, and writes nothing', async () => {
    const { pageService, writeList } = createService();

    await expect(
      pageService.update('gioi-thieu', ACTOR, {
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

describe('PageService.remove', () => {
  it('removes the page', async () => {
    const { pageService, writeList } = createService();

    await pageService.remove('gioi-thieu', ACTOR);

    expect(writeList).toEqual(['remove gioi-thieu']);
  });
});
