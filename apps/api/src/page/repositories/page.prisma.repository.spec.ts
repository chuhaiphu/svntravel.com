import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { PAGE_TYPE, VISIBILITY } from '@svntravel/contract';

import { Prisma } from '#src/persistence/prisma/generated/client.js';
import type { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import { PrismaPageRepository } from './page.prisma.repository.js';

interface QueryArgs {
  where: Record<string, unknown>;
  orderBy?: Record<string, string>[];
  skip?: number;
  take?: number;
}

function buildTableMock() {
  return {
    page: {
      count: jest.fn<(args: QueryArgs) => Promise<number>>().mockResolvedValue(0),
      findMany: jest.fn<(args: QueryArgs) => Promise<unknown[]>>().mockResolvedValue([]),
    },
  };
}

type TableMock = ReturnType<typeof buildTableMock>;

const readArgs = (mockFn: { mock: { calls: [QueryArgs][] } }) => mockFn.mock.calls[0][0];

describe('PrismaPageRepository — the shape of the list query', () => {
  let tableMock: TableMock;
  let pageRepository: PrismaPageRepository;

  beforeEach(() => {
    tableMock = buildTableMock();
    pageRepository = new PrismaPageRepository({
      client: tableMock,
    } as unknown as PrismaService);
  });

  it('asks for nothing in particular when no filter is given', async () => {
    await pageRepository.findAll({ filter: {} }, 1, 10);

    expect(readArgs(tableMock.page.findMany).where).toEqual({});
  });

  it('turns every filter field into one where clause', async () => {
    await pageRepository.findAll(
      {
        filter: {
          search: 'about',
          type: PAGE_TYPE.CONTACT,
          authorUserId: 'user-1',
          visibility: VISIBILITY.PRIVATE,
        },
      },
      1,
      10,
    );

    expect(readArgs(tableMock.page.findMany).where).toEqual({
      type: PAGE_TYPE.CONTACT,
      visibility: VISIBILITY.PRIVATE,
      author: { id: 'user-1' },
      title: { contains: 'about', mode: Prisma.QueryMode.insensitive },
    });
  });

  it('keeps the public list to public pages whatever the filter asks', async () => {
    await pageRepository.findAll(
      {
        filter: { visibility: VISIBILITY.PRIVATE },
        visibilityLock: VISIBILITY.PUBLIC,
      },
      1,
      10,
    );

    expect(readArgs(tableMock.page.findMany).where).toEqual({ visibility: VISIBILITY.PUBLIC });
  });

  it('falls back to the most recently updated first, ending on a tiebreaker on id', async () => {
    await pageRepository.findAll({ filter: {} }, 1, 10);

    expect(readArgs(tableMock.page.findMany).orderBy).toEqual([
      { updatedAt: 'desc' },
      { id: 'asc' },
    ]);
  });

  it('turns page and limit into skip and take', async () => {
    await pageRepository.findAll({ filter: {} }, 3, 20);

    const args = readArgs(tableMock.page.findMany);
    expect(args.skip).toBe(40);
    expect(args.take).toBe(20);
  });

  it('counts with the same where clause it lists with', async () => {
    const pageListParam = { filter: { search: 'about' } };
    await pageRepository.findAll(pageListParam, 1, 10);
    await pageRepository.count(pageListParam);

    expect(readArgs(tableMock.page.count).where).toEqual(
      readArgs(tableMock.page.findMany).where,
    );
  });
});
