'use client';

import { Select as BaseUiSelect } from '@base-ui/react/select';
import { useId, type ReactNode } from 'react';
import { LuCheck, LuChevronDown } from 'react-icons/lu';

import { Loader } from '@/components/primitive/loader/loader';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import type {
  BaseSingleSelectProps,
  SelectOption,
  SingleSelectLabel,
} from '@/components/primitive/single-select/single-select';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './single-select-static.module.css';

export type SingleSelectVariant = 'standalone' | 'adornment';

const VARIANT_CLASS: Record<SingleSelectVariant, string> = {
  standalone: styles.standalone,
  adornment: styles.adornment,
};

export type SingleSelectStaticProps = BaseSingleSelectProps &
  SingleSelectLabel & {
    variant?: SingleSelectVariant;
    // True while the content of the picked option is still loading.
    isLoading?: boolean;
    renderTrigger?: (selectedOption?: SelectOption) => ReactNode;
  };

export function SingleSelectStatic({
  value,
  onValueChange,
  options,
  placeholder,
  label,
  ariaLabel,
  id,
  disabled,
  variant = 'standalone',
  isLoading = false,
  renderTrigger,
  error,
  required,
  classNames,
}: SingleSelectStaticProps) {
  const errorId = useId();
  const selectedOption = options.find((option) => option.value === value);

  const select = (
    <BaseUiSelect.Root
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) onValueChange(nextValue);
      }}
      required={required}
      disabled={disabled || isLoading}
    >
      {label && (
        <BaseUiSelect.Label className={classNames?.label}>
          {label}
          {required && <RequiredMark />}
        </BaseUiSelect.Label>
      )}

      <BaseUiSelect.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={generateClassNames(
          classNames?.trigger,
          styles.trigger,
          VARIANT_CLASS[variant],
        )}
      >
        {renderTrigger ? (
          renderTrigger(selectedOption)
        ) : (
          <>
            <span className={styles.triggerLabel}>
              {selectedOption?.leftSection}
              <span className={styles.triggerText}>{selectedOption?.label ?? placeholder}</span>
            </span>
            {isLoading ? <Loader /> : <LuChevronDown className={styles.icon} aria-hidden />}
          </>
        )}
      </BaseUiSelect.Trigger>

      <BaseUiSelect.Portal>
        <BaseUiSelect.Positioner
          alignItemWithTrigger={false}
          align="start"
          collisionAvoidance={{ fallbackAxisSide: 'none' }}
          sideOffset={4}
        >
          <BaseUiSelect.Popup
            className={generateClassNames(classNames?.content, styles.content)}
          >
            <BaseUiSelect.List className={styles.viewport}>
              {options.map((option) => (
                <BaseUiSelect.Item
                  key={option.value}
                  value={option.value}
                  className={generateClassNames(classNames?.option, styles.option)}
                >
                  <span className={styles.optionLabel}>
                    {option.leftSection}
                    <BaseUiSelect.ItemText render={<span />}>
                      {option.label}
                    </BaseUiSelect.ItemText>
                  </span>
                  <BaseUiSelect.ItemIndicator className={styles.indicator}>
                    <LuCheck aria-hidden />
                  </BaseUiSelect.ItemIndicator>
                </BaseUiSelect.Item>
              ))}
            </BaseUiSelect.List>
          </BaseUiSelect.Popup>
        </BaseUiSelect.Positioner>
      </BaseUiSelect.Portal>
    </BaseUiSelect.Root>
  );

  const errorMessage = error && (
    <span id={errorId} role="alert" className={classNames?.error}>
      {error}
    </span>
  );

  return label ? (
    <div className={classNames?.wrapper}>
      {select}
      {errorMessage}
    </div>
  ) : (
    <>
      {select}
      {errorMessage}
    </>
  );
}
