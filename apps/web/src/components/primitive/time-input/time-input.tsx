'use client';

import { Autocomplete } from '@base-ui/react/autocomplete';
import { HH_MM_REGEX } from '@svntravel/contract';
import { useRef, useState } from 'react';
import { LuCheck } from 'react-icons/lu';

import {
  TextInput,
  type TextInputClassNames,
} from '@/components/primitive/text-input/text-input';
import { formatMinuteOfDay } from '@/utils/formatter/format-minute-of-day';

import styles from './time-input.module.css';

const TIME_STEP_MINUTES = 30;
const MINUTES_PER_DAY = 24 * 60;

const TIME_OPTION_LIST = Array.from(
  { length: MINUTES_PER_DAY / TIME_STEP_MINUTES },
  (_, index) => formatMinuteOfDay(index * TIME_STEP_MINUTES),
);

const TYPED_TIME_REGEX = /^(\d{1,2}):?(\d{2})$/;

export interface TimeInputProps {
  label?: string;
  name?: string;
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  classNames?: TextInputClassNames;
}

export function TimeInput({
  label,
  name,
  value,
  onValueChange,
  error,
  required,
  disabled,
  classNames,
}: TimeInputProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [isFiltering, setIsFiltering] = useState(false);

  const query = value.trim();
  let filteredTimeList = TIME_OPTION_LIST;
  if (isFiltering && query)
    filteredTimeList = TIME_OPTION_LIST.filter(
      (time) => time.startsWith(query) || time.startsWith(`0${query}`),
    );

  function handleValueChange(
    nextValue: string,
    eventDetails: Autocomplete.Root.ChangeEventDetails,
  ) {
    setIsFiltering(eventDetails.reason === 'input-change');
    onValueChange(nextValue);
  }

  function handleOpenChange(isNextOpen: boolean) {
    if (isNextOpen) setIsFiltering(false);
  }

  function handleOpenChangeComplete(isOpen: boolean) {
    const list = listRef.current;
    const selectedOption = list?.querySelector<HTMLElement>('[data-selected]');
    if (!isOpen || !list || !selectedOption) return;

    list.scrollTop =
      selectedOption.offsetTop - (list.clientHeight - selectedOption.offsetHeight) / 2;
  }

  function handleBlur() {
    const match = TYPED_TIME_REGEX.exec(value.trim());
    if (!match) return;

    const normalizedTime = `${match[1].padStart(2, '0')}:${match[2]}`;
    const isNormalizedTimeValid = HH_MM_REGEX.test(normalizedTime);
    if (isNormalizedTimeValid && normalizedTime !== value) onValueChange(normalizedTime);
  }

  return (
    <Autocomplete.Root
      items={TIME_OPTION_LIST}
      filteredItems={filteredTimeList}
      value={value}
      onValueChange={handleValueChange}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
      openOnInputClick
      disabled={disabled}
    >
      <Autocomplete.Input
        render={
          <TextInput
            label={label}
            name={name}
            error={error}
            required={required}
            placeholder="--:--"
            inputMode="numeric"
            autoComplete="off"
            onBlur={handleBlur}
            classNames={classNames}
          />
        }
      />

      <Autocomplete.Portal>
        <Autocomplete.Positioner align="start" sideOffset={4}>
          <Autocomplete.Popup className={styles.content}>
            <Autocomplete.List ref={listRef} className={styles.viewport}>
              {(time: string) => (
                <Autocomplete.Item
                  key={time}
                  value={time}
                  className={styles.option}
                  data-selected={time === value || undefined}
                >
                  {time}
                  {time === value && <LuCheck className={styles.indicator} aria-hidden />}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
