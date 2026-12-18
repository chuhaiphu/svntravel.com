'use client';

import { Popover } from '@base-ui/react/popover';
import { useState, type RefObject } from 'react';

import { Button } from '@/components/primitive/button/button';
import { DateCalendar } from '@/components/primitive/date-calendar/date-calendar';
import type { PeriodShortcut, PickedPeriod } from '@/interfaces/calendar-interfaces';
import { generateOffsetDate } from '@/utils/generator/generate-offset-date';
import { generatePeriodBetween } from '@/utils/generator/generate-period-between';
import { isDateInPeriod } from '@/utils/predicate/is-date-in-period';
import { isSamePeriod } from '@/utils/predicate/is-same-period';

import styles from './period-picker-content.module.css';

interface PeriodPickerContentProps {
  value: PickedPeriod | null;
  today: string;
  shortcutList: PeriodShortcut[];
  maxDayCount?: number;
  focusedCellRef: RefObject<HTMLTableCellElement | null>;
  onApply: (period: PickedPeriod | null) => void;
}

export function PeriodPickerContent({
  value,
  today,
  shortcutList,
  maxDayCount,
  focusedCellRef,
  onApply,
}: PeriodPickerContentProps) {
  const [draftPeriod, setDraftPeriod] = useState(value);
  const [anchorDate, setAnchorDate] = useState<string | null>(null);
  const [dateCalendarVersion, setDateCalendarVersion] = useState(0);

  let minDate: string | undefined;
  let maxDate: string | undefined;
  if (anchorDate !== null && maxDayCount !== undefined) {
    const maxDayOffset = maxDayCount - 1;
    minDate = generateOffsetDate(anchorDate, -maxDayOffset);
    maxDate = generateOffsetDate(anchorDate, maxDayOffset);
  }

  let initialFocusedDate = today;
  if (draftPeriod !== null && !isDateInPeriod(today, draftPeriod))
    initialFocusedDate = draftPeriod.startDate;

  function handleShortcutPick(period: PickedPeriod | null) {
    setDraftPeriod(period);
    setAnchorDate(null);
    setDateCalendarVersion(dateCalendarVersion + 1);
  }

  function pickCalendarDate(date: string) {
    if (anchorDate === null) {
      setAnchorDate(date);
      setDraftPeriod({ startDate: date, endDate: date });
      return;
    }

    setAnchorDate(null);
    setDraftPeriod(generatePeriodBetween(anchorDate, date));
  }

  return (
    <>
      <div className={styles.sections}>
        <div className={styles.shortcutList}>
          {shortcutList.map((shortcut) => (
            <button
              key={shortcut.label}
              type="button"
              className={styles.shortcut}
              aria-pressed={isSamePeriod(shortcut.period, draftPeriod)}
              onClick={() => handleShortcutPick(shortcut.period)}
            >
              <span className={styles.label}>{shortcut.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.dateCalendar}>
          <DateCalendar
            key={dateCalendarVersion}
            selectionMode="range"
            selectedPeriod={draftPeriod}
            today={today}
            initialFocusedDate={initialFocusedDate}
            focusedCellRef={focusedCellRef}
            anchorDate={anchorDate ?? undefined}
            minDate={minDate}
            maxDate={maxDate}
            onDateSelect={pickCalendarDate}
          />
        </div>
      </div>

      <div className={styles.footer}>
        <Popover.Close render={<Button>Cancel</Button>} />
        <Button tone="brand" variant="solid" onClick={() => onApply(draftPeriod)}>
          Apply
        </Button>
      </div>
    </>
  );
}
