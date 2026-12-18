'use client';

import type { ReactNode } from 'react';

import {
  SingleSelectSearchable,
  type SingleSelectSearchableProps,
} from './single-select-searchable/single-select-searchable';
import {
  SingleSelectStatic,
  type SingleSelectStaticProps,
} from './single-select-static/single-select-static';

export interface SelectOption {
  value: string;
  label: string;
  leftSection?: ReactNode;
}

export interface SelectClassNames {
  wrapper?: string;
  label?: string;
  trigger?: string;
  content?: string;
  option?: string;
  error?: string;
}

export interface BaseSingleSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  id?: string;
  error?: string;
  disabled?: boolean;
  classNames?: SelectClassNames;
}

export type SingleSelectLabel =
  | { label: string; ariaLabel?: never; required?: boolean }
  | { label?: never; ariaLabel: string; required?: boolean };

export type SingleSelectProps =
  | ({ searchable?: false } & SingleSelectStaticProps)
  | ({ searchable: true } & SingleSelectSearchableProps);

export function SingleSelect(props: SingleSelectProps) {
  return props.searchable ? (
    <SingleSelectSearchable {...props} />
  ) : (
    <SingleSelectStatic {...props} />
  );
}
