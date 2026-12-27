'use client';

import {
  useId,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { flushSync } from 'react-dom';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { DAYS_PER_WEEK, WeekdayOptions } from '@/constants/calendar-constants';
import type { Period, PickedPeriod } from '@/interfaces/calendar-interfaces';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { generateIsoWeekday } from '@/utils/generator/generate-iso-weekday';
import { generateMonthPeriod } from '@/utils/generator/generate-month-period';
import { generateOffsetDate } from '@/utils/generator/generate-offset-date';
import { generateOffsetMonth } from '@/utils/generator/generate-offset-month';
import { generatePeriodBetween } from '@/utils/generator/generate-period-between';
import { generatePeriodGrid } from '@/utils/generator/generate-period-grid';
import { isDateInPeriod } from '@/utils/predicate/is-date-in-period';

import styles from './date-calendar.module.css';

type DateCalendarLevel = 'day' | 'month' | 'year';

interface DateCalendarLevelCell {
  key: string;
  label: string;
  date: string;
  isFocused: boolean;
  isSelected: boolean;
  isToday: boolean;
  isDisabled: boolean;
}

const MONTHS_PER_YEAR = 12;
const GRID_COLUMN_COUNT = 3;
const GRID_CELL_COUNT = 12;

const MONTH_NUMBER_GRID = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
  [10, 11, 12],
];

const MONTH_NAME_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'long' });

const MONTH_NAME_LIST = Array.from({ length: MONTHS_PER_YEAR }, (_, monthIndex) =>
  MONTH_NAME_FORMAT.format(new Date(2000, monthIndex, 1)),
);

const LEVEL_NAVIGATION: Record<
  DateCalendarLevel,
  { monthStep: number; previousLabel: string; nextLabel: string }
> = {
  day: { monthStep: 1, previousLabel: 'Previous month', nextLabel: 'Next month' },
  month: { monthStep: MONTHS_PER_YEAR, previousLabel: 'Previous year', nextLabel: 'Next year' },
  year: {
    monthStep: MONTHS_PER_YEAR * GRID_CELL_COUNT,
    previousLabel: 'Previous 12 years',
    nextLabel: 'Next 12 years',
  },
};

const isPrefixInRange = (prefix: string, startDate?: string, endDate?: string) => {
  const isBeforeStart = startDate !== undefined && prefix < startDate.slice(0, prefix.length);
  const isAfterEnd = endDate !== undefined && prefix > endDate.slice(0, prefix.length);

  return !isBeforeStart && !isAfterEnd;
};

export interface DateCalendarClassNames {
  heading?: string;
  levelButton?: string;
  navButton?: string;
  weekday?: string;
  day?: string;
  levelCell?: string;
}

interface BaseDateCalendarProps {
  today: string;
  initialFocusedDate: string;
  focusedCellRef: RefObject<HTMLTableCellElement | null>;
  onDateSelect: (date: string) => void;
  anchorDate?: string;
  minDate?: string;
  maxDate?: string;
  classNames?: DateCalendarClassNames;
}

export type DateCalendarDateListProps = BaseDateCalendarProps & {
  selectionMode?: 'single' | 'multiple';
  selectedDateList: string[];
};

export type DateCalendarPeriodProps = BaseDateCalendarProps & {
  selectionMode: 'range';
  selectedPeriod: PickedPeriod | null;
};

export type DateCalendarProps = DateCalendarDateListProps | DateCalendarPeriodProps;

export function DateCalendar(props: DateCalendarProps) {
  const {
    today,
    initialFocusedDate,
    focusedCellRef,
    onDateSelect,
    selectionMode = 'single',
    anchorDate,
    minDate,
    maxDate,
    classNames,
  } = props;
  const headingId = useId();
  const [focusedDate, setFocusedDate] = useState(initialFocusedDate);
  const [level, setLevel] = useState<DateCalendarLevel>('day');
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const [year, month] = focusedDate.split('-').map(Number);
  const monthPrefix = focusedDate.slice(0, 7);
  const navigation = LEVEL_NAVIGATION[level];
  const gridStartYear = Math.floor(year / GRID_CELL_COUNT) * GRID_CELL_COUNT;
  const yearGrid = Array.from({ length: GRID_CELL_COUNT / GRID_COLUMN_COUNT }, (_, rowIndex) =>
    Array.from(
      { length: GRID_COLUMN_COUNT },
      (_, columnIndex) => gridStartYear + rowIndex * GRID_COLUMN_COUNT + columnIndex,
    ),
  );
  const isMultiselectable = selectionMode !== 'single';

  const isDateOutsideMonth = (date: string) => !date.startsWith(monthPrefix);
  const isPrefixDisabled = (prefix: string) => !isPrefixInRange(prefix, minDate, maxDate);
  const isDateDisabled = (date: string) => isDateOutsideMonth(date) || isPrefixDisabled(date);
  const isPrefixSelected = (prefix: string) =>
    props.selectionMode === 'range'
      ? isPrefixInRange(prefix, props.selectedPeriod?.startDate, props.selectedPeriod?.endDate)
      : props.selectedDateList.some((date) => date.startsWith(prefix));

  const isHoveredDateEnabled = hoveredDate !== null && !isDateDisabled(hoveredDate);
  let previewPeriod: Period | null = null;
  if (anchorDate !== undefined && isHoveredDateEnabled)
    previewPeriod = generatePeriodBetween(anchorDate, hoveredDate);

  function moveFocus(date: string, nextLevel: DateCalendarLevel = level) {
    flushSync(() => {
      setFocusedDate(date);
      setLevel(nextLevel);
    });
    focusedCellRef.current?.focus();
  }

  function selectDate(date: string) {
    setFocusedDate(date);
    if (!isDateDisabled(date)) onDateSelect(date);
  }

  function pickLevelCell(cell: DateCalendarLevelCell) {
    if (cell.isDisabled) return moveFocus(cell.date);

    moveFocus(cell.date, level === 'year' ? 'month' : 'day');
  }

  function moveLevelUp() {
    moveFocus(focusedDate, level === 'day' ? 'month' : 'year');
  }

  function handleDayGridKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const monthStep = event.shiftKey ? MONTHS_PER_YEAR : 1;

    switch (event.key) {
      case 'Enter':
      case ' ':
        selectDate(focusedDate);
        break;
      case 'ArrowLeft':
        moveFocus(generateOffsetDate(focusedDate, -1));
        break;
      case 'ArrowRight':
        moveFocus(generateOffsetDate(focusedDate, 1));
        break;
      case 'ArrowUp':
        moveFocus(generateOffsetDate(focusedDate, -DAYS_PER_WEEK));
        break;
      case 'ArrowDown':
        moveFocus(generateOffsetDate(focusedDate, DAYS_PER_WEEK));
        break;
      case 'Home':
        moveFocus(generateOffsetDate(focusedDate, 1 - generateIsoWeekday(focusedDate)));
        break;
      case 'End':
        moveFocus(
          generateOffsetDate(focusedDate, DAYS_PER_WEEK - generateIsoWeekday(focusedDate)),
        );
        break;
      case 'PageUp':
        moveFocus(generateOffsetMonth(focusedDate, -monthStep));
        break;
      case 'PageDown':
        moveFocus(generateOffsetMonth(focusedDate, monthStep));
        break;
      default:
        return;
    }

    event.preventDefault();
  }

  function handleLevelCellClick(event: MouseEvent<HTMLTableCellElement>) {
    const { date } = event.currentTarget.dataset;
    if (date) pickLevelCell(generateLevelCell(date));
  }

  function handleLevelGridKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const monthsPerCell = level === 'month' ? 1 : MONTHS_PER_YEAR;
    const cellIndex = level === 'month' ? month - 1 : year % GRID_CELL_COUNT;
    const columnIndex = cellIndex % GRID_COLUMN_COUNT;

    switch (event.key) {
      case 'Enter':
      case ' ':
        pickLevelCell(generateLevelCell(focusedDate));
        break;
      case 'ArrowLeft':
        moveFocus(generateOffsetMonth(focusedDate, -monthsPerCell));
        break;
      case 'ArrowRight':
        moveFocus(generateOffsetMonth(focusedDate, monthsPerCell));
        break;
      case 'ArrowUp':
        moveFocus(generateOffsetMonth(focusedDate, -GRID_COLUMN_COUNT * monthsPerCell));
        break;
      case 'ArrowDown':
        moveFocus(generateOffsetMonth(focusedDate, GRID_COLUMN_COUNT * monthsPerCell));
        break;
      case 'Home':
        moveFocus(generateOffsetMonth(focusedDate, -columnIndex * monthsPerCell));
        break;
      case 'End':
        moveFocus(
          generateOffsetMonth(
            focusedDate,
            (GRID_COLUMN_COUNT - 1 - columnIndex) * monthsPerCell,
          ),
        );
        break;
      case 'PageUp':
        moveFocus(generateOffsetMonth(focusedDate, -GRID_CELL_COUNT * monthsPerCell));
        break;
      case 'PageDown':
        moveFocus(generateOffsetMonth(focusedDate, GRID_CELL_COUNT * monthsPerCell));
        break;
      default:
        return;
    }

    event.preventDefault();
  }

  function generateMonthCell(monthNumber: number): DateCalendarLevelCell {
    const prefix = `${year}-${String(monthNumber).padStart(2, '0')}`;

    return {
      key: prefix,
      label: MONTH_NAME_LIST[monthNumber - 1],
      date: generateOffsetMonth(focusedDate, monthNumber - month),
      isFocused: monthNumber === month,
      isSelected: isPrefixSelected(prefix),
      isToday: today.startsWith(prefix),
      isDisabled: isPrefixDisabled(prefix),
    };
  }

  function generateYearCell(cellYear: number): DateCalendarLevelCell {
    const prefix = String(cellYear);

    return {
      key: prefix,
      label: prefix,
      date: generateOffsetMonth(focusedDate, (cellYear - year) * MONTHS_PER_YEAR),
      isFocused: cellYear === year,
      isSelected: isPrefixSelected(prefix),
      isToday: today.startsWith(prefix),
      isDisabled: isPrefixDisabled(prefix),
    };
  }

  function generateLevelCell(date: string): DateCalendarLevelCell {
    const [cellYear, cellMonth] = date.split('-').map(Number);

    return level === 'month' ? generateMonthCell(cellMonth) : generateYearCell(cellYear);
  }

  function renderDayCell(date: string) {
    const isFocused = date === focusedDate;
    const isOutsideMonth = isDateOutsideMonth(date);
    const isDisabled = isDateDisabled(date);
    const isSelected = isPrefixSelected(date);
    const isInPreviewPeriod = previewPeriod !== null && isDateInPeriod(date, previewPeriod);
    const isPreviewed = isInPreviewPeriod && !isDisabled && !isSelected;
    const focusableTabIndex = isFocused ? 0 : -1;

    return (
      <td
        key={date}
        ref={isFocused ? focusedCellRef : undefined}
        tabIndex={isOutsideMonth ? undefined : focusableTabIndex}
        aria-selected={isDisabled ? undefined : isSelected}
        aria-disabled={isDisabled || undefined}
        aria-current={date === today ? 'date' : undefined}
        data-preview={isPreviewed || undefined}
        data-outside-month={isOutsideMonth || undefined}
        className={generateClassNames(classNames?.day, styles.day)}
        onClick={isOutsideMonth ? undefined : () => selectDate(date)}
        onMouseEnter={() => setHoveredDate(date)}
      >
        {Number(date.slice(8, 10))}
      </td>
    );
  }

  function renderLevelCell(cell: DateCalendarLevelCell) {
    return (
      <td
        key={cell.key}
        ref={cell.isFocused ? focusedCellRef : undefined}
        tabIndex={cell.isFocused ? 0 : -1}
        aria-selected={cell.isDisabled ? undefined : cell.isSelected}
        aria-disabled={cell.isDisabled || undefined}
        aria-current={cell.isToday ? 'true' : undefined}
        data-date={cell.date}
        className={generateClassNames(classNames?.levelCell, styles.levelCell)}
        onClick={handleLevelCellClick}
      >
        {cell.label}
      </td>
    );
  }

  let title: string;
  if (level === 'year')
    title = `${yearGrid[0][0]} – ${yearGrid[yearGrid.length - 1][GRID_COLUMN_COUNT - 1]}`;
  else if (level === 'month') title = String(year);
  else title = `${MONTH_NAME_LIST[month - 1]} ${year}`;

  let grid: ReactNode;
  if (level === 'day') {
    const monthPeriod = generateMonthPeriod(focusedDate);
    const monthGrid = generatePeriodGrid(monthPeriod);

    grid = (
      <table
        role="grid"
        aria-labelledby={headingId}
        aria-multiselectable={isMultiselectable || undefined}
        className={generateClassNames(
          styles.grid,
          selectionMode === 'range' ? styles.rangeGrid : styles.dayGrid,
        )}
        onKeyDown={handleDayGridKeyDown}
        onMouseLeave={() => setHoveredDate(null)}
      >
        <thead>
          <tr>
            {WeekdayOptions.map((weekday) => (
              <th
                key={weekday.value}
                scope="col"
                abbr={weekday.ariaLabel}
                className={generateClassNames(classNames?.weekday, styles.weekday)}
              >
                {weekday.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {monthGrid.map((week) => (
            <tr key={week[0]}>{week.map(renderDayCell)}</tr>
          ))}
        </tbody>
      </table>
    );
  } else {
    const cellGrid =
      level === 'month'
        ? MONTH_NUMBER_GRID.map((row) => row.map(generateMonthCell))
        : yearGrid.map((row) => row.map(generateYearCell));

    grid = (
      <table
        role="grid"
        aria-labelledby={headingId}
        aria-multiselectable={isMultiselectable || undefined}
        className={styles.levelGrid}
        onKeyDown={handleLevelGridKeyDown}
      >
        <tbody>
          {cellGrid.map((row) => (
            <tr key={row[0].key}>{row.map(renderLevelCell)}</tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className={styles.dateCalendar}>
      <div className={styles.header}>
        <button
          type="button"
          className={generateClassNames(classNames?.navButton, styles.navButton)}
          aria-label={navigation.previousLabel}
          onClick={() =>
            setFocusedDate(generateOffsetMonth(focusedDate, -navigation.monthStep))
          }
        >
          <LuChevronLeft aria-hidden />
        </button>

        <h2
          className={generateClassNames(classNames?.heading, styles.heading)}
          aria-live="polite"
        >
          {level === 'year' ? (
            <span id={headingId}>{title}</span>
          ) : (
            <button
              type="button"
              className={generateClassNames(classNames?.levelButton, styles.levelButton)}
              aria-label={`${title}, choose another ${level === 'day' ? 'month' : 'year'}`}
              onClick={moveLevelUp}
            >
              <span id={headingId}>{title}</span>
            </button>
          )}
        </h2>

        <button
          type="button"
          className={generateClassNames(classNames?.navButton, styles.navButton)}
          aria-label={navigation.nextLabel}
          onClick={() => setFocusedDate(generateOffsetMonth(focusedDate, navigation.monthStep))}
        >
          <LuChevronRight aria-hidden />
        </button>
      </div>

      {grid}
    </div>
  );
}
