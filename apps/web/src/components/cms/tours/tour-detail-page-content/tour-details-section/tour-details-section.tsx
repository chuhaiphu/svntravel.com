'use client';

import {
  TOUR_DURATION_DAYS_MAX,
  TOUR_DURATION_DAYS_MIN,
  TOUR_DURATION_DAYS_STEP,
  TOUR_HOME_POSITION_MAX,
} from '@svntravel/contract';
import { useId } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { NumberInput } from '@/components/primitive/number-input/number-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { formatDurationDays } from '@/utils/formatter/format-duration-days';

import styles from './tour-details-section.module.css';

const UNSET_OPTION_VALUE = 'NONE';

const DURATION_DAYS_OPTION_COUNT =
  (TOUR_DURATION_DAYS_MAX - TOUR_DURATION_DAYS_MIN) / TOUR_DURATION_DAYS_STEP + 1;

// Example: the 60 durations run 'Half day', '1 day', '1.5 days' and so on up to '30 days'.
const DURATION_DAYS_OPTION_LIST = [
  { value: UNSET_OPTION_VALUE, label: 'Not set' },
  ...Array.from({ length: DURATION_DAYS_OPTION_COUNT }, (_, index) => {
    const durationDays = TOUR_DURATION_DAYS_MIN + index * TOUR_DURATION_DAYS_STEP;
    return { value: String(durationDays), label: formatDurationDays(durationDays) };
  }),
];

const HOME_POSITION_OPTION_LIST = [
  { value: UNSET_OPTION_VALUE, label: 'Not pinned' },
  ...Array.from({ length: TOUR_HOME_POSITION_MAX }, (_, index) => ({
    value: String(index + 1),
    label: String(index + 1),
  })),
];

// A select holds string values, so UNSET_OPTION_VALUE stands for a column left empty.
// Example: null maps to 'NONE', and 1.5 maps to '1.5'.
const generateOptionValue = (columnValue: number | null) =>
  columnValue === null ? UNSET_OPTION_VALUE : String(columnValue);

// Example: 'NONE' maps back to null, and '1.5' maps back to 1.5.
const parseOptionValue = (optionValue: string) =>
  optionValue === UNSET_OPTION_VALUE ? null : Number(optionValue);

interface TourDetailsSectionProps {
  durationDays: number | null;
  durationDaysError?: string;
  homePosition: number | null;
  homePositionError?: string;
  adultPrice: number | null;
  adultPriceError?: string;
  discountPrice: number | null;
  discountPriceError?: string;
  childPrice: number | null;
  childPriceError?: string;
  disabled: boolean;
  onDurationDaysChange: (durationDays: number | null) => void;
  onHomePositionChange: (homePosition: number | null) => void;
  onAdultPriceChange: (adultPrice: number | null) => void;
  onDiscountPriceChange: (discountPrice: number | null) => void;
  onChildPriceChange: (childPrice: number | null) => void;
}

export function TourDetailsSection({
  durationDays,
  durationDaysError,
  homePosition,
  homePositionError,
  adultPrice,
  adultPriceError,
  discountPrice,
  discountPriceError,
  childPrice,
  childPriceError,
  disabled,
  onDurationDaysChange,
  onHomePositionChange,
  onAdultPriceChange,
  onDiscountPriceChange,
  onChildPriceChange,
}: TourDetailsSectionProps) {
  const adultPriceId = useId();
  const childPriceId = useId();

  const selectClassNames = {
    wrapper: styles.field,
    label: styles.label,
    trigger: styles.control,
    error: styles.error,
  };

  const priceClassNames = {
    wrapper: styles.field,
    label: styles.label,
    field: styles.priceField,
    input: styles.input,
    error: styles.error,
  };

  const currencyAdornment = <span className={styles.currency}>VND</span>;

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Tour details</h2>

      <div className={styles.row}>
        <SingleSelect
          label="Duration"
          value={generateOptionValue(durationDays)}
          onValueChange={(value) => onDurationDaysChange(parseOptionValue(value))}
          options={DURATION_DAYS_OPTION_LIST}
          error={durationDaysError}
          disabled={disabled}
          classNames={selectClassNames}
        />

        <SingleSelect
          label="Pin to home"
          value={generateOptionValue(homePosition)}
          onValueChange={(value) => onHomePositionChange(parseOptionValue(value))}
          options={HOME_POSITION_OPTION_LIST}
          error={homePositionError}
          disabled={disabled}
          classNames={selectClassNames}
        />
      </div>

      <div className={styles.priceRow}>
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor={adultPriceId}>
              Adult price
            </label>
            <Hint ariaLabel="Explain the Adult price field">
              Only public tours with an adult price accept bookings.
            </Hint>
          </div>
          <NumberInput
            id={adultPriceId}
            ariaLabel="Adult price"
            format="integer"
            value={adultPrice}
            onValueChange={onAdultPriceChange}
            error={adultPriceError}
            disabled={disabled}
            adornment={currencyAdornment}
            classNames={priceClassNames}
          />
        </div>

        <NumberInput
          label="Discount price"
          format="integer"
          value={discountPrice}
          onValueChange={onDiscountPriceChange}
          error={discountPriceError}
          disabled={disabled}
          adornment={currencyAdornment}
          classNames={priceClassNames}
        />

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor={childPriceId}>
              Child price
            </label>
            <Hint ariaLabel="Explain the Child price field">
              Enter 0 if children travel free. Leave it empty to accept adults only.
            </Hint>
          </div>
          <NumberInput
            id={childPriceId}
            ariaLabel="Child price"
            format="integer"
            value={childPrice}
            onValueChange={onChildPriceChange}
            error={childPriceError}
            disabled={disabled}
            adornment={currencyAdornment}
            classNames={priceClassNames}
          />
        </div>
      </div>
    </section>
  );
}
