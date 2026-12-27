'use client';

import { Popover } from '@base-ui/react/popover';
import { useRef, useState, type KeyboardEvent } from 'react';
import { LuCalendar } from 'react-icons/lu';

import {
  DateCalendar,
  type DateCalendarClassNames,
} from '@/components/primitive/date-calendar/date-calendar';
import {
  TextInput,
  type TextInputClassNames,
} from '@/components/primitive/text-input/text-input';
import { formatCalendarDate } from '@/utils/formatter/format-calendar-date';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { parseTypedDate } from '@/utils/parser/parse-typed-date';

import styles from './date-input.module.css';

export interface DateInputClassNames extends TextInputClassNames, DateCalendarClassNames {
  toggle?: string;
  popup?: string;
}

export interface DateInputProps {
  label?: string;
  name?: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  today: string;
  minDate?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  classNames?: DateInputClassNames;
}

export function DateInput({
  label,
  name,
  value,
  onValueChange,
  today,
  minDate,
  error,
  required,
  disabled,
  classNames,
}: DateInputProps) {
  const focusedCellRef = useRef<HTMLTableCellElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [draftText, setDraftText] = useState<string | null>(null);

  const displayText = draftText ?? (value ? formatCalendarDate(value) : '');

  // The calendar opens on the value, or on the first date from today that can be picked.
  let initialFocusedDate = today;
  if (value) initialFocusedDate = value;
  else if (minDate && minDate > today) initialFocusedDate = minDate;

  function commitDraftText() {
    if (draftText === null) return;

    const typedDate = parseTypedDate(draftText);
    onValueChange(typedDate);
    if (typedDate || draftText.trim() === '') setDraftText(null);
  }

  // Enter submits the form while the field keeps the focus, so the form receives the typed date first.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') commitDraftText();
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
        onBlur={commitDraftText}
        onKeyDown={handleKeyDown}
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
            className={generateClassNames(classNames?.toggle, styles.toggle)}
            disabled={disabled}
            aria-label={value ? `Change date, ${formatCalendarDate(value)}` : 'Choose date'}
          >
            <LuCalendar aria-hidden />
          </Popover.Trigger>
        }
      />

      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8}>
          <Popover.Popup
            className={generateClassNames(classNames?.popup, styles.popup)}
            initialFocus={focusedCellRef}
          >
            <Popover.Close className={styles.close}>Close</Popover.Close>
            <DateCalendar
              selectedDateList={value ? [value] : []}
              today={today}
              minDate={minDate}
              initialFocusedDate={initialFocusedDate}
              focusedCellRef={focusedCellRef}
              onDateSelect={handleDateSelect}
              classNames={classNames}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
