import { describe, expect, it, jest } from '@jest/globals';
import { ERROR_RESOURCE } from '@svntravel/contract';

import type { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import { PrismaTourCategoryRepository } from './tour-category.prisma.repository.js';

const SUB_CATEGORY_ROW = { id: 'sa-pa-uuid', title: 'Sa Pa' };

function buildTableMock() {
  return {
    tourCategory: {
      findMany: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([SUB_CATEGORY_ROW]),
    },
    $queryRaw: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([SUB_CATEGORY_ROW]),
  };
}

describe('PrismaTourCategoryRepository', () => {
  const tourCategoryRepository = new PrismaTourCategoryRepository({
    client: buildTableMock(),
  } as unknown as PrismaService);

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
