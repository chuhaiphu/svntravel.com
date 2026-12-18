import { describe, expect, it } from '@jest/globals';

import { formatPeriodLabel } from './format-period-label';

const SHORTCUT_LIST = [
  { label: 'All customers', period: null },
  { label: 'From today', period: { startDate: '2026-10-23' } },
  { label: 'Today', period: { startDate: '2026-10-23', endDate: '2026-10-23' } },
  { label: 'This month', period: { startDate: '2026-10-01', endDate: '2026-10-31' } },
];

describe('formatPeriodLabel', () => {
  it('names the shortcut the period matches', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-10-23', endDate: '2026-10-23' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('Today');
  });

  it('names the "All" row for no period', () => {
    expect(formatPeriodLabel(null, SHORTCUT_LIST)).toBe('All customers');
  });

  it('names the "From today" row for a period with no end', () => {
    const periodLabel = formatPeriodLabel({ startDate: '2026-10-23' }, SHORTCUT_LIST);

    expect(periodLabel).toBe('From today');
  });

  it('names a whole month after its shortcut before the month', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-10-01', endDate: '2026-10-31' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('This month');
  });

  it('reads a whole month with no shortcut as the month', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-09-01', endDate: '2026-09-30' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('09/2026');
  });

  it('reads a Monday-to-Sunday week as the week', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-12-28', endDate: '2027-01-03' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('Week 28/12/2026 – 03/01/2027');
  });

  it('reads seven days from another weekday as the two ends, the year written once', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-10-17', endDate: '2026-10-23' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('17/10 – 23/10/2026');
  });

  it('writes both years when the period crosses into the next one', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-12-25', endDate: '2027-01-05' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('25/12/2026 – 05/01/2027');
  });

  it('reads one day as its date', () => {
    const periodLabel = formatPeriodLabel(
      { startDate: '2026-10-15', endDate: '2026-10-15' },
      SHORTCUT_LIST,
    );

    expect(periodLabel).toBe('15/10/2026');
  });
});
