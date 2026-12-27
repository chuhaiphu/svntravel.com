import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ERROR_RESOURCE } from '@svntravel/contract';

import type { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import { PrismaTourRepository } from './tour.prisma.repository.js';

interface QueryArgs {
  where: Record<string, unknown>;
  orderBy: Record<string, unknown>[];
}

function buildTableMock() {
  return {
    tour: {
      findMany: jest.fn<(args: QueryArgs) => Promise<unknown[]>>().mockResolvedValue([]),
    },
    $queryRaw: jest
      .fn<() => Promise<unknown[]>>()
      .mockResolvedValue([{ id: 'tour-uuid', title: 'Sa Pa Trekking' }]),
  };
}

type TableMock = ReturnType<typeof buildTableMock>;

const readArgs = (mockFn: { mock: { calls: [QueryArgs][] } }) => mockFn.mock.calls[0][0];

describe('PrismaTourRepository', () => {
  let tableMock: TableMock;
  let tourRepository: PrismaTourRepository;

  beforeEach(() => {
    tableMock = buildTableMock();
    tourRepository = new PrismaTourRepository({
      client: tableMock,
    } as unknown as PrismaService);
  });

  it('keeps every tour when the caller names no pin state', async () => {
    await tourRepository.findAll({ filter: {} }, 1, 10);

    expect(readArgs(tableMock.tour.findMany).where.homePosition).toBeUndefined();
  });

  it.each([
    [true, { not: null }],
    [false, null],
  ])('narrows the pin state %p to the homePosition clause %p', async (isPinned, clause) => {
    await tourRepository.findAll({ filter: { isPinned } }, 1, 10);

    expect(readArgs(tableMock.tour.findMany).where.homePosition).toEqual(clause);
  });

  it('finds the tours that visit at least one of the chosen provinces', async () => {
    await tourRepository.findAll({ filter: { provinces: ['HA_NOI', 'HUE'] } }, 1, 10);

    expect(readArgs(tableMock.tour.findMany).where.provinces).toEqual({
      hasSome: ['HA_NOI', 'HUE'],
    });
  });

  it('puts the most recently updated tour first among tours at the same home position', async () => {
    await tourRepository.findAll(
      { filter: { sortBy: 'homePosition', sortOrder: 'asc' } },
      1,
      10,
    );

    expect(readArgs(tableMock.tour.findMany).orderBy).toEqual([
      { homePosition: 'asc' },
      { updatedAt: 'desc' },
      { id: 'asc' },
    ]);
  });

  it('names a tour that uses the image as a TOUR violation', async () => {
    const violationList = await tourRepository.findByMediaKey('ha-long-bay.jpg', 5);

    expect(violationList).toEqual([
      { resource: ERROR_RESOURCE.TOUR, id: 'tour-uuid', name: 'Sa Pa Trekking' },
    ]);
  });
});
