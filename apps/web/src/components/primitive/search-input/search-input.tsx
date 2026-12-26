'use client';

import { LuSearch } from 'react-icons/lu';

import { Loader } from '@/components/primitive/loader/loader';
import { TextInput, type TextInputProps } from '@/components/primitive/text-input/text-input';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './search-input.module.css';

export type SearchInputVariant = 'standalone' | 'row';

const VARIANT_CLASS: Record<SearchInputVariant, string> = {
  standalone: styles.standalone,
  row: styles.row,
};

export interface SearchInputClassNames {
  wrapper?: string;
  field?: string;
}

export interface SearchInputProps extends Omit<
  TextInputProps,
  'type' | 'adornment' | 'classNames' | 'label' | 'error'
> {
  variant?: SearchInputVariant;
  // True while the results of the typed text are still loading.
  isLoading?: boolean;
  classNames?: SearchInputClassNames;
}

export function SearchInput({
  variant = 'standalone',
  isLoading = false,
  classNames,
  ...inputProps
}: SearchInputProps) {
  const adornment = isLoading ? (
    <span className={styles.icon}>
      <Loader />
    </span>
  ) : (
    <LuSearch className={styles.icon} aria-hidden />
  );

  return (
    <TextInput
      type="search"
      adornment={adornment}
      classNames={{
        wrapper: classNames?.wrapper,
        field: generateClassNames(classNames?.field, styles.field, VARIANT_CLASS[variant]),
        input: styles.input,
      }}
      {...inputProps}
    />
  );
}
