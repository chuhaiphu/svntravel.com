'use client';

import { startTransition, useEffect, useState } from 'react';

import { DateInput } from '@/components/primitive/date-input/date-input';
import type { TextInputClassNames } from '@/components/primitive/text-input/text-input';
import { formatFullDate } from '@/utils/formatter/format-full-date';
import { generateCalendarDate } from '@/utils/generator/generate-calendar-date';
import { generateOffsetDate } from '@/utils/generator/generate-offset-date';

import styles from './travel-date-input.module.css';

interface TravelDateInputProps {
  label: string;
  name: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  // The earliest date of the calendar, tomorrow in Vietnam when it is omitted.
  minDate?: string;
  error?: string;
  classNames?: TextInputClassNames;
}

export function TravelDateInput({
  label,
  name,
  value,
  onValueChange,
  minDate,
  error,
  classNames,
}: TravelDateInputProps) {
  // The page is prerendered HTML, so the date is empty until the field runs in the browser.
  const [today, setToday] = useState('');

  useEffect(() => {
    startTransition(() => setToday(generateCalendarDate(new Date())));
  }, []);

  const tomorrow = today ? generateOffsetDate(today, 1) : undefined;

  return (
    <div className={styles.root}>
      <DateInput
        label={label}
        name={name}
        required
        value={value}
        onValueChange={onValueChange}
        today={today}
        minDate={minDate ?? tomorrow}
        disabled={!today}
        error={error}
        classNames={{
          ...classNames,
          toggle: styles.toggle,
          popup: styles.popup,
          heading: styles.heading,
          levelButton: styles.levelButton,
          navButton: styles.navButton,
          weekday: styles.weekday,
          day: styles.day,
          levelCell: styles.levelCell,
        }}
      />
      {value && !error && <p className={styles.fullDate}>{formatFullDate(value)}</p>}
    </div>
  );
}
