'use client';

import { LuSearch } from 'react-icons/lu';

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
  classNames?: SearchInputClassNames;
}

export function SearchInput({
  variant = 'standalone',
  classNames,
  ...inputProps
}: SearchInputProps) {
  return (
    <TextInput
      type="search"
      adornment={<LuSearch className={styles.icon} aria-hidden />}
      classNames={{
        wrapper: classNames?.wrapper,
        field: generateClassNames(classNames?.field, styles.field, VARIANT_CLASS[variant]),
        input: styles.input,
      }}
      {...inputProps}
    />
  );
}
