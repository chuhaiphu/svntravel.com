import { describe, expect, it } from '@jest/globals';

import { generatePaginationMeta } from './generate-pagination-meta.js';

describe('generatePaginationMeta', () => {
  it.each([
    [0, 20, 0],
    [12, 10, 2],
    [40, 20, 2],
    [1, 20, 1],
  ])('reports %s items at %s per page as %s pages', (total, limit, totalPages) => {
    expect(generatePaginationMeta(1, limit, total).totalPages).toBe(totalPages);
  });

  it('echoes the slice the caller asked for', () => {
    expect(generatePaginationMeta(2, 10, 12)).toEqual({
      page: 2,
      limit: 10,
      total: 12,
      totalPages: 2,
    });
  });
});
