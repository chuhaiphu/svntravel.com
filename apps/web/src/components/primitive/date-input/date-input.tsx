'use client';

import { Popover } from '@base-ui/react/popover';
import { useRef, useState } from 'react';
import { LuCalendar } from 'react-icons/lu';

import { DateCalendar } from '@/components/primitive/date-calendar/date-calendar';
import {
  TextInput,
  type TextInputClassNames,
} from '@/components/primitive/text-input/text-input';
import { formatCalendarDate } from '@/utils/formatter/format-calendar-date';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { parseTypedDate } from '@/utils/parser/parse-typed-date';

import styles from './date-input.module.css';

export interface DateInputProps {
  label?: string;
  name?: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  today: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  classNames?: TextInputClassNames;
}

export function DateInput({
  label,
  name,
  value,
  onValueChange,
  today,
  error,
  required,
  disabled,
  classNames,
}: DateInputProps) {
  const focusedCellRef = useRef<HTMLTableCellElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [draftText, setDraftText] = useState<string | null>(null);

  const displayText = draftText ?? (value ? formatCalendarDate(value) : '');

  function handleBlur() {
    if (draftText === null) return;

    const typedDate = parseTypedDate(draftText);
    onValueChange(typedDate);
    if (typedDate || draftText.trim() === '') setDraftText(null);
  }

  function handleDateSelect(date: string) {
    setDraftText(null);
    onValueChange(date);
    setIsOpen(false);
  }

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen} modal="trap-focus">
      <TextInput
        label={label}
        name={name}
        value={displayText}
        onChange={(event) => setDraftText(event.target.value)}
        onBlur={handleBlur}
        error={error}
        required={required}
        disabled={disabled}
        placeholder="dd/mm/yyyy"
        inputMode="numeric"
        autoComplete="off"
        classNames={{
          ...classNames,
          field: generateClassNames(classNames?.field, styles.field),
          input: generateClassNames(classNames?.input, styles.input),
        }}
        adornment={
          <Popover.Trigger
            className={styles.toggle}
            disabled={disabled}
            aria-label={value ? `Change date, ${formatCalendarDate(value)}` : 'Choose date'}
          >
            <LuCalendar aria-hidden />
          </Popover.Trigger>
        }
      />

      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8}>
          <Popover.Popup className={styles.popup} initialFocus={focusedCellRef}>
            <Popover.Close className={styles.close}>Close</Popover.Close>
            <DateCalendar
              selectedDateList={value ? [value] : []}
              today={today}
              initialFocusedDate={value ?? today}
              focusedCellRef={focusedCellRef}
              onDateSelect={handleDateSelect}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
