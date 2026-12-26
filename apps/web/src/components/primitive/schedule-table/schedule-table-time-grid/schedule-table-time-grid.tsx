'use client';

import type { TimeZone } from '@svntravel/contract';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import type {
  BaseScheduleTableProps,
  ScheduleTableSlotMinutes,
} from '@/components/primitive/schedule-table/schedule-table';
import { formatMinuteOfDay } from '@/utils/formatter/format-minute-of-day';
import { formatWeekdayDate } from '@/utils/formatter/format-weekday-date';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { generateOffsetDate } from '@/utils/generator/generate-offset-date';
import { generatePeriodDateList } from '@/utils/generator/generate-period-date-list';
import { generateZonedDateTime } from '@/utils/generator/generate-zoned-date-time';
import { generateZonedInstant } from '@/utils/generator/generate-zoned-instant';
import { isEmptyAreaClick } from '@/utils/predicate/is-empty-area-click';

import styles from './schedule-table-time-grid.module.css';

const DAY_MIN_WIDTH_REM = 12;
const TIME_AXIS_WIDTH_REM = 4.5;
const MINUTE_MS = 60_000;
const MINUTES_PER_DAY = 24 * 60;
const SCROLL_START_MINUTE_OF_DAY = 8 * 60;
const DAY_START_TIME = '00:00';
// A card moves right by STACK_STEP_REM for each card still running when it starts, and is drawn on top of them.
// The offset stops at STACK_OFFSET_MAX_PERCENT of the day column, so the top card keeps at least half of it.
const STACK_STEP_REM = 1;
const STACK_OFFSET_MAX_PERCENT = 50;

const SLOT_HEIGHT_REM: Record<ScheduleTableSlotMinutes, number> = {
  15: 2.875,
  30: 3.375,
  60: 4,
};

export type ScheduleTableTimeGridProps<TData> = BaseScheduleTableProps & {
  now: string;
  timeZone: TimeZone;
  slotMinutes: ScheduleTableSlotMinutes;
  data: TData[];
  getItemKey: (item: TData) => string;
  getItemStartAt: (item: TData) => string;
  getItemEndAt: (item: TData) => string;
  renderItem: (item: TData, date: string) => ReactNode;
  onSlotClick?: (date: string, time: string) => void;
};

interface TimeGridSegment<TData> {
  item: TData;
  startMinute: number;
  endMinute: number;
}

interface TimeGridStackedSegment<TData> extends TimeGridSegment<TData> {
  stackLevel: number;
}

function calculateMinuteOfDay(instantMs: number, timeZone: TimeZone): number {
  const instant = new Date(instantMs);
  const zonedDateTime = generateZonedDateTime(instant, timeZone);
  const hour = Number(zonedDateTime.slice(11, 13));
  const minute = Number(zonedDateTime.slice(14, 16));

  return hour * 60 + minute;
}

export function ScheduleTableTimeGrid<TData>({
  period,
  today,
  ariaLabel,
  isLoading,
  now,
  timeZone,
  slotMinutes,
  data,
  getItemKey,
  getItemStartAt,
  getItemEndAt,
  renderItem,
  onSlotClick,
}: ScheduleTableTimeGridProps<TData>) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollStartLabelRef = useRef<HTMLSpanElement>(null);
  const [nowMs, setNowMs] = useState(() => Date.parse(now));

  useEffect(() => {
    const intervalId = setInterval(() => setNowMs(Date.now()), MINUTE_MS);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const scrollStartLabel = scrollStartLabelRef.current;
    if (!scroller || !scrollStartLabel) return;

    scroller.scrollTop = scrollStartLabel.offsetTop;
  }, [period.startDate, period.endDate, slotMinutes]);

  const periodDateList = generatePeriodDateList(period);
  const slotHeightRem = SLOT_HEIGHT_REM[slotMinutes];
  const slotCount = MINUTES_PER_DAY / slotMinutes;
  const slotStartMinuteList = Array.from(
    { length: slotCount },
    (_, index) => index * slotMinutes,
  );
  const dayHeight = `${slotCount * slotHeightRem}rem`;
  const minWidth = `${TIME_AXIS_WIDTH_REM + DAY_MIN_WIDTH_REM * periodDateList.length}rem`;

  function generateMinuteOffset(minuteCount: number) {
    return `${(minuteCount / slotMinutes) * slotHeightRem}rem`;
  }

  function handleDayClick(event: MouseEvent<HTMLDivElement>, date: string) {
    if (!onSlotClick || !isEmptyAreaClick(event.currentTarget, event.target)) return;

    const dayRect = event.currentTarget.getBoundingClientRect();
    const clickMinute = ((event.clientY - dayRect.top) / dayRect.height) * MINUTES_PER_DAY;
    const slotStartMinute = Math.floor(clickMinute / slotMinutes) * slotMinutes;
    const lastSlotStartMinute = MINUTES_PER_DAY - slotMinutes;
    const clickedSlotStartMinute = Math.min(slotStartMinute, lastSlotStartMinute);
    const slotTime = formatMinuteOfDay(clickedSlotStartMinute);
    onSlotClick(date, slotTime);
  }

  function renderDayColumn(date: string) {
    const dayStartMs = generateZonedInstant(date, DAY_START_TIME, timeZone).getTime();
    const nextDate = generateOffsetDate(date, 1);
    const dayEndMs = generateZonedInstant(nextDate, DAY_START_TIME, timeZone).getTime();

    const segmentList: TimeGridSegment<TData>[] = [];
    for (const item of data) {
      const startMs = Date.parse(getItemStartAt(item));
      const endMs = Date.parse(getItemEndAt(item));
      const isOnDay = startMs < dayEndMs && endMs > dayStartMs;
      if (!isOnDay) continue;

      const startMinute = startMs < dayStartMs ? 0 : calculateMinuteOfDay(startMs, timeZone);
      const endMinute =
        endMs >= dayEndMs ? MINUTES_PER_DAY : calculateMinuteOfDay(endMs, timeZone);
      const oneSlotEndMinute = startMinute + slotMinutes;
      const stretchedEndMinute = Math.max(endMinute, oneSlotEndMinute);
      const drawnEndMinute = Math.min(MINUTES_PER_DAY, stretchedEndMinute);
      segmentList.push({ item, startMinute, endMinute: drawnEndMinute });
    }
    segmentList.sort(
      (segment, otherSegment) =>
        segment.startMinute - otherSegment.startMinute ||
        otherSegment.endMinute - segment.endMinute,
    );

    const stackedSegmentList: TimeGridStackedSegment<TData>[] = [];
    for (const segment of segmentList) {
      const runningSegmentList = stackedSegmentList.filter(
        (stackedSegment) => stackedSegment.endMinute > segment.startMinute,
      );
      const stackLevel = runningSegmentList.length;
      stackedSegmentList.push({ ...segment, stackLevel });
    }

    const isNowOnDay = nowMs >= dayStartMs && nowMs < dayEndMs;
    const nowMinute = calculateMinuteOfDay(nowMs, timeZone);

    return (
      <td
        key={date}
        className={generateClassNames(
          styles.cell,
          date === today ? styles.highlighted : undefined,
          styles.timeGridCell,
        )}
      >
        <div
          className={generateClassNames(
            styles.timeGridDay,
            onSlotClick ? styles.clickable : undefined,
          )}
          style={{ height: dayHeight, backgroundSize: `100% ${slotHeightRem}rem` }}
          onClick={onSlotClick ? (event) => handleDayClick(event, date) : undefined}
        >
          <ul className={styles.timeGridItemList}>
            {stackedSegmentList.map((stackedSegment) => (
              <li
                key={getItemKey(stackedSegment.item)}
                className={styles.timeGridItem}
                style={{
                  top: generateMinuteOffset(stackedSegment.startMinute),
                  height: generateMinuteOffset(
                    stackedSegment.endMinute - stackedSegment.startMinute,
                  ),
                  left: `min(${stackedSegment.stackLevel * STACK_STEP_REM}rem, ${STACK_OFFSET_MAX_PERCENT}%)`,
                }}
              >
                {renderItem(stackedSegment.item, date)}
              </li>
            ))}
          </ul>

          {isNowOnDay && (
            <div
              aria-hidden
              className={styles.nowLine}
              style={{ top: generateMinuteOffset(nowMinute) }}
            />
          )}
        </div>
      </td>
    );
  }

  return (
    <LoadingRegion isLoading={isLoading}>
      <div
        ref={scrollerRef}
        role="group"
        aria-label={ariaLabel}
        tabIndex={0}
        className={styles.scroller}
      >
        <table
          style={{ minWidth }}
          className={generateClassNames(styles.table, styles.timeGrid)}
        >
          <colgroup>
            <col style={{ width: `${TIME_AXIS_WIDTH_REM}rem` }} />
            {periodDateList.map((date) => (
              <col key={date} />
            ))}
          </colgroup>

          <thead>
            <tr>
              <td className={generateClassNames(styles.headerCell, styles.timeAxisCorner)} />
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
            <tr>
              <td
                className={generateClassNames(
                  styles.cell,
                  styles.timeGridCell,
                  styles.timeAxisCell,
                )}
              >
                <div className={styles.timeAxis} style={{ height: dayHeight }}>
                  {slotStartMinuteList.map((slotStartMinute) => (
                    <span
                      key={slotStartMinute}
                      ref={
                        slotStartMinute === SCROLL_START_MINUTE_OF_DAY
                          ? scrollStartLabelRef
                          : undefined
                      }
                      aria-hidden
                      className={styles.slotLabel}
                      style={{ top: generateMinuteOffset(slotStartMinute) }}
                    >
                      {formatMinuteOfDay(slotStartMinute)}
                    </span>
                  ))}
                </div>
              </td>
              {periodDateList.map(renderDayColumn)}
            </tr>
          </tbody>
        </table>
      </div>
    </LoadingRegion>
  );
}
