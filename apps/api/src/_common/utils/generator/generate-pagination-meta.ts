import type { PaginationMeta } from '@svntravel/contract';

export const generatePaginationMeta = (
  page: number,
  limit: number,
  total: number,
): PaginationMeta => ({ page, limit, total, totalPages: Math.ceil(total / limit) });
