// RULE: a filter schema exposing a `<x>From` / `<x>To` pair must reject `from > to`.
//
// `collection-param.schema.spec.ts` tests the rule FUNCTION
// this `filter-range.spec.ts` tests that each schema actually CALLS it
//
//   isInstantFromNotLaterThanTo(later, earlier) === false               ← collection-param.schema.spec.ts
//   contactSubmissionFilterSchema.safeParse({ createdAtFrom: later,     ← here
//                                             createdAtTo: earlier }) fails
import { describe, expect, it } from '@jest/globals';

import * as contractPackage from '../src/index.js';

interface FilterField {
  options?: readonly unknown[];
  safeParse(input: unknown): { success: boolean };
}

interface FilterSchema {
  shape: Record<string, FilterField>;
  safeParse(input: unknown): { error?: { issues: { path: PropertyKey[] }[] } };
}

const isFilterSchema = (value: unknown) =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as FilterSchema).safeParse === 'function' &&
  typeof (value as FilterSchema).shape === 'object';

const BOUND_FORMATS = [
  { earlier: '2026-01-01T00:00:00.000Z', later: '2026-01-02T00:00:00.000Z' },
  { earlier: '2026-01-01', later: '2026-01-02' },
];

const buildRequiredInput = (schema: FilterSchema) =>
  Object.fromEntries(
    Object.entries(schema.shape)
      .filter(([, field]) => !field.safeParse(undefined).success)
      .map(([key, field]) => [key, field.options?.[0]]),
  );

const filterSchemaList = Object.entries(contractPackage).filter(
  ([name, schema]) => name.endsWith('FilterSchema') && isFilterSchema(schema),
);

// One entry per date range found in the package. A schema may hold more than one, hence flatMap.
//
//   contactSubmissionFilterSchema { createdAtFrom, createdAtTo, search }
//     → { caseName: 'contactSubmissionFilterSchema — createdAtFrom', from: 'createdAtFrom', to: 'createdAtTo' }
const rangeCaseList = filterSchemaList.flatMap(([name, schema]) => {
  const keyList = Object.keys((schema as FilterSchema).shape);
  return keyList
    .filter((key) => key.endsWith('From') && keyList.includes(`${key.slice(0, -4)}To`))
    .map((from) => ({
      caseName: `${name} — ${from}`,
      schema: schema as FilterSchema,
      from,
      to: `${from.slice(0, -4)}To`,
    }));
});

const findRangeIssueFieldList = (
  schema: FilterSchema,
  from: string,
  to: string,
  input: unknown,
) =>
  (schema.safeParse(input).error?.issues ?? [])
    .map((issue) => String(issue.path[0]))
    .filter((field) => field === from || field === to);

// Adding a filter schema. What happens per case:
//
//   { hiredFrom, hiredTo } + a range rule  →  2 new passing tests
//   { hiredFrom, hiredTo } , no range rule →  FAILS "rejects from > to"
//   { hiredFrom } only                     →  FAILS "has no unpaired range bound"
//   { status } , no dates                  →  ignored, nothing added
describe('filter range', () => {
  // What is pinned here is the DISCOVERY: a renamed suffix or a
  // changed export shape empties this list, and the sweep below would then pass by finding nothing.
  it('discovers the exported filter schemas', () => {
    expect(filterSchemaList.length).toBeGreaterThan(0);
  });

  // `rangeCaseList` only picks up a `From` whose `To` twin exists.
  // Listing every unpaired bound turns that silent drop into a named failure.
  it('has no unpaired range bound', () => {
    const unpairedBoundList = filterSchemaList.flatMap(([name, schema]) => {
      const keyList = Object.keys((schema as FilterSchema).shape);
      const hasTwin = (key: string) =>
        key.endsWith('From')
          ? keyList.includes(`${key.slice(0, -4)}To`)
          : keyList.includes(`${key.slice(0, -2)}From`);
      return keyList
        .filter((key) => (key.endsWith('From') || key.endsWith('To')) && !hasTwin(key))
        .map((key) => `${name}.${key}`);
    });

    expect(unpairedBoundList).toEqual([]);
  });

  // Guarded because Jest throws `.each called with an empty Array of table data` on an empty table.
  if (rangeCaseList.length === 0) return;

  describe.each(rangeCaseList)('$caseName', ({ schema, from, to }) => {
    const requiredInput = buildRequiredInput(schema);

    // Bounds come in two formats and each pair takes only one:
    //   createdAtFrom         is z.iso.datetime() → "2026-01-01T00:00:00.000Z"
    //   a calendarField bound is z.iso.date()     → "2026-01-01"
    const format = BOUND_FORMATS.find(
      ({ earlier, later }) =>
        findRangeIssueFieldList(schema, from, to, { [from]: earlier, [to]: later }).length ===
        0,
    );

    // Here that schema has no working format, so `format` is undefined and this fails instead.
    it('accepts one of the known bound formats in order', () => {
      expect(format).toBeDefined();
    });

    // The rule itself. No need to inspect the schema's checks and still catch a schema that forgot to call it.
    //   createdAtFrom: 2026-01-02, createdAtTo: 2026-01-01  →  an issue on createdAtTo
    // A schema missing the range rule reports nothing on the range and fails here.
    it('rejects from > to', () => {
      expect(
        findRangeIssueFieldList(schema, from, to, {
          ...requiredInput,
          [from]: format?.later,
          [to]: format?.earlier,
        }),
      ).toContain(to);
    });
  });
});
