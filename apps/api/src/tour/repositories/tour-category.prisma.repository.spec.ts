import { describe, expect, it, jest } from '@jest/globals';
import { ERROR_RESOURCE, VISIBILITY } from '@svntravel/contract';

import type { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import { PrismaTourCategoryRepository } from './tour-category.prisma.repository.js';

const SUB_CATEGORY_ROW = { id: 'sa-pa-uuid', title: 'Sa Pa' };
const TOUR_LINK_ROW = { tourCategoryId: 'sa-pa-uuid', tourId: 'fansipan-trek-uuid' };

function buildTableMock() {
  return {
    tourCategory: {
      findMany: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([SUB_CATEGORY_ROW]),
    },
    tourCategoryTour: {
      findMany: jest
        .fn<(args: { where: unknown }) => Promise<unknown[]>>()
        .mockResolvedValue([TOUR_LINK_ROW]),
    },
    $queryRaw: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([SUB_CATEGORY_ROW]),
  };
}

describe('PrismaTourCategoryRepository', () => {
  const tableMock = buildTableMock();
  const tourCategoryRepository = new PrismaTourCategoryRepository({
    client: tableMock,
  } as unknown as PrismaService);

  it('reads the links of the tours with the given visibility', async () => {
    const tourLinkList = await tourCategoryRepository.findAllTourLinks(VISIBILITY.PUBLIC);

    expect(tourLinkList).toEqual([TOUR_LINK_ROW]);
    expect(tableMock.tourCategoryTour.findMany.mock.calls[0][0].where).toEqual({
      tour: { visibility: VISIBILITY.PUBLIC },
    });
  });

  it('names a sub-category as a TOUR_CATEGORY violation', async () => {
    const violationList = await tourCategoryRepository.findChildren('northern-vietnam-uuid', 5);

    expect(violationList).toEqual([
      { resource: ERROR_RESOURCE.TOUR_CATEGORY, id: 'sa-pa-uuid', name: 'Sa Pa' },
    ]);
  });

  it('names a category that uses the image as a TOUR_CATEGORY violation', async () => {
    const violationList = await tourCategoryRepository.findByMediaKey('ha-long-bay.jpg', 5);

    expect(violationList).toEqual([
      { resource: ERROR_RESOURCE.TOUR_CATEGORY, id: 'sa-pa-uuid', name: 'Sa Pa' },
    ]);
  });
});
