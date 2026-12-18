'use client';

import { Popover } from '@base-ui/react/popover';
import { useRef, useState } from 'react';
import { LuCalendar, LuChevronDown, LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { Button } from '@/components/primitive/button/button';
import type { Period, PeriodShortcut, PickedPeriod } from '@/interfaces/calendar-interfaces';
import { formatPeriodLabel } from '@/utils/formatter/format-period-label';
import { generateOffsetPeriod } from '@/utils/generator/generate-offset-period';
import { isSamePeriod } from '@/utils/predicate/is-same-period';

import { PeriodPickerContent } from './period-picker-content';
import styles from './period-picker.module.css';

interface BasePeriodPickerProps {
  ariaLabel: string;
  today: string;
  shortcutList: PeriodShortcut[];
  maxDayCount?: number;
}

export type PeriodPickerStaticProps = BasePeriodPickerProps & {
  steppable?: false;
  value: PickedPeriod | null;
  onValueChange: (value: PickedPeriod | null) => void;
};

export type PeriodPickerSteppableProps = BasePeriodPickerProps & {
  steppable: true;
  value: Period;
  onValueChange: (value: Period) => void;
};

export type PeriodPickerProps = PeriodPickerStaticProps | PeriodPickerSteppableProps;

export function PeriodPicker(props: PeriodPickerProps) {
  const { value, ariaLabel, today, shortcutList, maxDayCount } = props;
  const focusedCellRef = useRef<HTMLTableCellElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const label = formatPeriodLabel(value, shortcutList);

  function applyPeriod(period: PickedPeriod | null) {
    setIsOpen(false);
    if (isSamePeriod(period, value)) return;

    if (!props.steppable) props.onValueChange(period);
    else if (period?.endDate !== undefined) props.onValueChange(period);
  }

  function renderPopover() {
    return (
      <Popover.Root open={isOpen} onOpenChange={setIsOpen} modal="trap-focus">
        <Popover.Trigger className={styles.trigger} aria-label={`${ariaLabel}, ${label}`}>
          <LuCalendar className={styles.icon} aria-hidden />
          <span className={styles.label}>{label}</span>
          <LuChevronDown className={styles.chevron} aria-hidden />
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={8}>
            <Popover.Popup className={styles.popup} initialFocus={focusedCellRef}>
              <PeriodPickerContent
                value={value}
                today={today}
                shortcutList={shortcutList}
                maxDayCount={maxDayCount}
                focusedCellRef={focusedCellRef}
                onApply={applyPeriod}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  }

  if (!props.steppable) return renderPopover();

  const stepPeriod = (periodOffset: number) => {
    const steppedPeriod = generateOffsetPeriod(props.value, periodOffset);
    props.onValueChange(steppedPeriod);
  };

  return (
    <div className={styles.picker}>
      <Button
        size="icon"
        aria-label="Previous period"
        leftSection={<LuChevronLeft aria-hidden />}
        onClick={() => stepPeriod(-1)}
      />

      {renderPopover()}

      <Button
        size="icon"
        aria-label="Next period"
        leftSection={<LuChevronRight aria-hidden />}
        onClick={() => stepPeriod(1)}
      />
    </div>
  );
}
