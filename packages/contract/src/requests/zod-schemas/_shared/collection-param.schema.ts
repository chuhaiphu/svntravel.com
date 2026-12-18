import { z } from 'zod';

import { PAGE_SIZE_MAX } from '../../../constants/collection-param.constant.js';

export const paginationParamSchema = {
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(PAGE_SIZE_MAX).optional(),
};

export const searchParamSchema = {
  search: z.string().trim().min(1).optional(),
};

export const booleanField = z.stringbool().optional();

export const generateSortParam = <const T extends readonly [string, ...string[]]>(
  sortableFieldList: T,
) => ({
  sortBy: z.enum(sortableFieldList).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const instantField = z.iso.datetime().optional();
export const calendarField = z.iso.date().optional();

export const isInstantFromNotLaterThanTo = (from?: string, to?: string) =>
  !from || !to || new Date(from) <= new Date(to);
export const isCalendarFromNotLaterThanTo = (from?: string, to?: string) =>
  !from || !to || from <= to;

export const refineCreatedAtRange = (
  { createdAtFrom, createdAtTo }: { createdAtFrom?: string; createdAtTo?: string },
  ctx: z.RefinementCtx,
) => {
  if (!createdAtFrom && !createdAtTo) return;
  if (!createdAtFrom) {
    ctx.addIssue({
      code: 'custom',
      message: 'createdAtFrom is required when createdAtTo is provided',
      path: ['createdAtFrom'],
    });
    return;
  }
  if (!createdAtTo) {
    ctx.addIssue({
      code: 'custom',
      message: 'createdAtTo is required when createdAtFrom is provided',
      path: ['createdAtTo'],
    });
    return;
  }
  if (!isInstantFromNotLaterThanTo(createdAtFrom, createdAtTo)) {
    ctx.addIssue({
      code: 'custom',
      message: 'createdAtTo must be on or after createdAtFrom',
      path: ['createdAtTo'],
    });
  }
};
