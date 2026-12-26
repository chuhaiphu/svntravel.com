'use client';

import type { MouseEvent, ReactNode } from 'react';

import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import type { BaseScheduleTableProps } from '@/components/primitive/schedule-table/schedule-table';
import { DAYS_PER_WEEK, WeekdayDisplay, WeekdayOptions } from '@/constants/calendar-constants';
import { formatDayMonth } from '@/utils/formatter/format-day-month';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { generatePeriodGrid } from '@/utils/generator/generate-period-grid';
import { isDateInPeriod } from '@/utils/predicate/is-date-in-period';
import { isEmptyAreaClick } from '@/utils/predicate/is-empty-area-click';

import styles from './schedule-table-day-grid.module.css';

const DAY_MIN_WIDTH_REM = 10;

export type ScheduleTableDayGridProps = BaseScheduleTableProps & {
  renderDay: (date: string) => ReactNode;
  onDayClick?: (date: string) => void;
  emptyMessage?: ReactNode;
};

export function ScheduleTableDayGrid({
  period,
  today,
  ariaLabel,
  isLoading,
  renderDay,
  onDayClick,
  emptyMessage,
}: ScheduleTableDayGridProps) {
  const periodGrid = generatePeriodGrid(period);
  const isInSingleMonth = period.startDate.slice(0, 7) === period.endDate.slice(0, 7);
  const minWidth = `${DAY_MIN_WIDTH_REM * DAYS_PER_WEEK}rem`;

  function handleDayCellClick(event: MouseEvent<HTMLTableCellElement>, date: string) {
    if (!onDayClick || !isEmptyAreaClick(event.currentTarget, event.target)) return;

    onDayClick(date);
  }

  function renderDayGridCell(date: string) {
    if (!isDateInPeriod(date, period))
      return <td key={date} className={generateClassNames(styles.cell, styles.muted)} />;

    const isToday = date === today;
    const isFirstDayOfMonth = date.endsWith('-01');
    let dayString: string | number = Number(date.slice(8, 10));
    // Show month label on the 1st day (e.g. "01/12") when the grid spans across multiple months.
    if (!isInSingleMonth && isFirstDayOfMonth) dayString = formatDayMonth(date);

    return (
      <td
        key={date}
        aria-current={isToday ? 'date' : undefined}
        className={generateClassNames(
          styles.cell,
          isToday ? styles.highlighted : undefined,
          onDayClick ? styles.clickable : undefined,
        )}
        onClick={onDayClick ? (event) => handleDayCellClick(event, date) : undefined}
      >
        <div className={styles.day}>
          <span
            className={generateClassNames(styles.dayString, isToday ? styles.today : undefined)}
          >
            {dayString}
          </span>
          <div className={styles.dayContent}>{renderDay(date)}</div>
        </div>
      </td>
    );
  }

  return (
    <LoadingRegion isLoading={isLoading}>
      <div role="group" aria-label={ariaLabel} tabIndex={0} className={styles.scroller}>
        <table style={{ minWidth }} className={styles.table}>
          <thead>
            <tr>
              {WeekdayOptions.map((weekday) => (
                <th key={weekday.value} scope="col" className={styles.headerCell}>
                  {WeekdayDisplay[Number(weekday.value)]}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {emptyMessage !== undefined ? (
              <tr>
                <td className={styles.empty} colSpan={DAYS_PER_WEEK}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              periodGrid.map((week) => (
                <tr key={week[0]} className={styles.row}>
                  {week.map(renderDayGridCell)}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </LoadingRegion>
  );
}
