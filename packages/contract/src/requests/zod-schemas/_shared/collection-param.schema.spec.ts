import { describe, expect, it } from '@jest/globals';
import { z } from 'zod';

import {
  booleanField,
  calendarField,
  generateSortParam,
  instantField,
  isCalendarFromNotLaterThanTo,
  isInstantFromNotLaterThanTo,
  paginationParamSchema,
  refineCreatedAtRange,
  searchParamSchema,
} from './collection-param.schema.js';

const orderFilterSchema = z.strictObject({
  ...paginationParamSchema,
  ...searchParamSchema,
  ...generateSortParam(['code', 'paidAt']),
  isRefunded: booleanField,
});

describe('pagination', () => {
  it.each([
    ['an empty string', { page: '' }],
    ['a non-numeric string', { page: 'abc' }],
    ['zero', { page: '0' }],
    ['a fraction', { page: '2.5' }],
    ['a limit above the ceiling', { limit: '101' }],
  ])('rejects %s', (_case, query) => {
    expect(orderFilterSchema.safeParse(query).success).toBe(false);
  });

  it('coerces a numeric string into a number', () => {
    const result = orderFilterSchema.safeParse({ page: '2', limit: '20' });

    expect(result.success && result.data.page).toBe(2);
    expect(result.success && result.data.limit).toBe(20);
  });
});

describe('the assembled filter', () => {
  it('parses an empty query into an empty object, filling nothing in', () => {
    const result = orderFilterSchema.safeParse({});

    expect(result.success && result.data).toEqual({});
  });

  it('rejects an unknown parameter', () => {
    expect(orderFilterSchema.safeParse({ pageSize: '20' }).success).toBe(false);
  });

  it('rejects a blank search', () => {
    expect(orderFilterSchema.safeParse({ search: '   ' }).success).toBe(false);
  });
});

describe('booleanField', () => {
  it.each([
    ['false', false],
    ['0', false],
    ['off', false],
    ['true', true],
    ['1', true],
    ['yes', true],
  ])('parses %s into the boolean %s', (input, expected) => {
    const result = orderFilterSchema.safeParse({ isRefunded: input });

    expect(result.success && result.data.isRefunded).toBe(expected);
  });

  it.each([['maybe'], ['2'], ['']])('rejects %s', (input) => {
    expect(orderFilterSchema.safeParse({ isRefunded: input }).success).toBe(false);
  });
});

describe('sorting', () => {
  it('accepts a declared field', () => {
    const sortBy: z.infer<typeof orderFilterSchema>['sortBy'] = 'code';
    const result = orderFilterSchema.safeParse({ sortBy, sortOrder: 'desc' });

    expect(result.success && result.data.sortBy).toBe('code');
  });

  it('rejects a field the endpoint never declared', () => {
    expect(orderFilterSchema.safeParse({ sortBy: 'initialCost' }).success).toBe(false);
  });

  it('rejects a direction outside asc and desc', () => {
    expect(orderFilterSchema.safeParse({ sortOrder: 'ascending' }).success).toBe(false);
  });
});

describe('temporal bounds', () => {
  it.each([
    ['a bare calendar date', '2026-08-11'],
    ['an offset datetime', '2026-08-11T07:00:00+07:00'],
  ])('instantField rejects %s', (_case, input) => {
    expect(instantField.safeParse(input).success).toBe(false);
  });

  it('instantField accepts a UTC instant', () => {
    expect(instantField.safeParse('2026-08-11T00:00:00Z').success).toBe(true);
  });

  it('calendarField rejects an instant', () => {
    expect(calendarField.safeParse('2026-08-11T00:00:00Z').success).toBe(false);
  });

  it('calendarField accepts a bare calendar date', () => {
    expect(calendarField.safeParse('2026-08-11').success).toBe(true);
  });
});

describe('isInstantFromNotLaterThanTo', () => {
  it.each([
    ['an end after the start', '2026-08-01T00:00:00Z', '2026-08-31T00:00:00.000Z', true],
    ['an end on the start', '2026-08-01T00:00:00.000Z', '2026-08-01T00:00:00.000Z', true],
    ['an end before the start', '2026-08-31T00:00:00.000Z', '2026-08-01T00:00:00.000Z', false],
    ['a missing bound', undefined, '2026-08-01T00:00:00.000Z', true],
  ])('answers %s', (_case, from, to, isInOrder) => {
    expect(isInstantFromNotLaterThanTo(from, to)).toBe(isInOrder);
  });
});

describe('isCalendarFromNotLaterThanTo', () => {
  it.each([
    ['an end after the start', '2026-08-01', '2026-08-31', true],
    ['an end on the start', '2026-08-01', '2026-08-01', true],
    ['an end before the start', '2026-08-31', '2026-08-01', false],
    ['a missing bound', '2026-08-01', undefined, true],
  ])('answers %s', (_case, from, to, isInOrder) => {
    expect(isCalendarFromNotLaterThanTo(from, to)).toBe(isInOrder);
  });
});

describe('refineCreatedAtRange', () => {
  const createdAtRangeSchema = z
    .strictObject({ createdAtFrom: instantField, createdAtTo: instantField })
    .superRefine(refineCreatedAtRange);

  it.each([
    ['no bound', {}],
    [
      'both bounds in order',
      { createdAtFrom: '2026-08-01T00:00:00.000Z', createdAtTo: '2026-08-31T00:00:00.000Z' },
    ],
    [
      'both bounds on the same instant',
      { createdAtFrom: '2026-08-01T00:00:00.000Z', createdAtTo: '2026-08-01T00:00:00.000Z' },
    ],
  ])('accepts %s', (_case, range) => {
    expect(createdAtRangeSchema.safeParse(range).success).toBe(true);
  });

  it.each([
    ['a start with no end', { createdAtFrom: '2026-08-01T00:00:00.000Z' }, ['createdAtTo']],
    ['an end with no start', { createdAtTo: '2026-08-31T00:00:00.000Z' }, ['createdAtFrom']],
    [
      'an end before the start',
      { createdAtFrom: '2026-08-31T00:00:00.000Z', createdAtTo: '2026-08-01T00:00:00.000Z' },
      ['createdAtTo'],
    ],
  ])('refuses %s at the bound it names', (_case, range, path) => {
    const result = createdAtRangeSchema.safeParse(range);

    expect(result.error?.issues.map((issue) => issue.path)).toEqual([path]);
  });
});
