import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ARTICLE_KIND } from '@svntravel/contract';

import type { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import { PrismaArticleRepository } from './article.prisma.repository.js';

interface QueryArgs {
  where: Record<string, unknown>;
}

function buildTableMock() {
  return {
    article: {
      findMany: jest.fn<(args: QueryArgs) => Promise<unknown[]>>().mockResolvedValue([]),
    },
  };
}

type TableMock = ReturnType<typeof buildTableMock>;

const readArgs = (mockFn: { mock: { calls: [QueryArgs][] } }) => mockFn.mock.calls[0][0];

describe('PrismaArticleRepository — the author filter', () => {
  let tableMock: TableMock;
  let articleRepository: PrismaArticleRepository;

  beforeEach(() => {
    tableMock = buildTableMock();
    articleRepository = new PrismaArticleRepository({
      client: tableMock,
    } as unknown as PrismaService);
  });

  it('keeps every author when the caller names none', async () => {
    await articleRepository.findAll({ filter: { kind: ARTICLE_KIND.TOPIC } }, 1, 10);

    expect(readArgs(tableMock.article.findMany).where.author).toBeUndefined();
  });

  it('narrows to the named author', async () => {
    await articleRepository.findAll(
      { filter: { kind: ARTICLE_KIND.TOPIC, authorUserId: 'user-1' } },
      1,
      10,
    );

    expect(readArgs(tableMock.article.findMany).where.author).toEqual({ id: 'user-1' });
  });
});
