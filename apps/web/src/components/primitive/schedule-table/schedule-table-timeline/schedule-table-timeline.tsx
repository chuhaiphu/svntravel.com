import type { ReactNode } from 'react';

import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import type { BaseScheduleTableProps } from '@/components/primitive/schedule-table/schedule-table';
import { formatWeekdayDate } from '@/utils/formatter/format-weekday-date';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { generatePeriodDateList } from '@/utils/generator/generate-period-date-list';

import styles from './schedule-table-timeline.module.css';

const ROW_HEADER_WIDTH_REM = 12;
const DAY_MIN_WIDTH_REM = 12;

export type ScheduleTableTimelineProps<TData> = BaseScheduleTableProps & {
  data: TData[];
  getRowKey: (data: TData) => string;
  rowHeaderLabel: string;
  renderRowHeader: (data: TData) => ReactNode;
  renderCell: (data: TData, date: string) => ReactNode;
  emptyMessage: ReactNode;
};

export function ScheduleTableTimeline<TData>({
  period,
  today,
  ariaLabel,
  isLoading,
  data,
  getRowKey,
  rowHeaderLabel,
  renderRowHeader,
  renderCell,
  emptyMessage,
}: ScheduleTableTimelineProps<TData>) {
  const periodDateList = generatePeriodDateList(period);
  const minWidth = `${ROW_HEADER_WIDTH_REM + DAY_MIN_WIDTH_REM * periodDateList.length}rem`;

  function renderTimelineRow(row: TData) {
    return (
      <tr key={getRowKey(row)} className={styles.row}>
        <th scope="row" className={generateClassNames(styles.cell, styles.rowHeaderCell)}>
          {renderRowHeader(row)}
        </th>
        {periodDateList.map((date) => (
          <td
            key={date}
            className={generateClassNames(
              styles.cell,
              date === today ? styles.highlighted : undefined,
            )}
          >
            <div className={styles.dayContent}>{renderCell(row, date)}</div>
          </td>
        ))}
      </tr>
    );
  }

  return (
    <LoadingRegion isLoading={isLoading}>
      <div role="group" aria-label={ariaLabel} tabIndex={0} className={styles.scroller}>
        <table style={{ minWidth }} className={styles.table}>
          <colgroup>
            <col style={{ width: `${ROW_HEADER_WIDTH_REM}rem` }} />
            {periodDateList.map((date) => (
              <col key={date} />
            ))}
          </colgroup>

          <thead>
            <tr>
              <th scope="col" className={styles.headerCell}>
                {rowHeaderLabel}
              </th>
              {periodDateList.map((date) => (
                <th
                  key={date}
                  scope="col"
                  aria-current={date === today ? 'date' : undefined}
                  className={generateClassNames(
                    styles.headerCell,
                    date === today ? styles.highlighted : undefined,
                  )}
                >
                  {formatWeekdayDate(date)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.length === 0 ? (
              <tr>
                <td className={styles.empty} colSpan={periodDateList.length + 1}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map(renderTimelineRow)
            )}
          </tbody>
        </table>
      </div>
    </LoadingRegion>
  );
}
