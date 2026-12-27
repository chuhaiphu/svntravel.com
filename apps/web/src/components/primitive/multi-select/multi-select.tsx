'use client';

import {
  MultiSelectGrouped,
  type MultiSelectGroupedProps,
} from './multi-select-grouped/multi-select-grouped';
import {
  MultiSelectSearchable,
  type MultiSelectSearchableProps,
} from './multi-select-searchable/multi-select-searchable';
import {
  MultiSelectStatic,
  type MultiSelectStaticProps,
} from './multi-select-static/multi-select-static';

export interface MultiSelectClassNames {
  wrapper?: string;
  label?: string;
  trigger?: string;
  error?: string;
}

export interface BaseMultiSelectProps {
  values: string[];
  onValuesChange: (values: string[]) => void;
  placeholder?: string;
  id?: string;
  error?: string;
  disabled?: boolean;
  classNames?: MultiSelectClassNames;
}

export type MultiSelectLabel =
  | { label: string; ariaLabel?: never; required?: boolean }
  | { label?: never; ariaLabel: string; required?: never };

export type MultiSelectProps =
  | ({ grouped?: false; searchable?: false } & MultiSelectStaticProps)
  | ({ grouped?: false; searchable: true } & MultiSelectSearchableProps)
  | ({ grouped: true } & MultiSelectGroupedProps);

export function MultiSelect(props: MultiSelectProps) {
  if (props.grouped) return <MultiSelectGrouped {...props} />;
  if (props.searchable) return <MultiSelectSearchable {...props} />;

  return <MultiSelectStatic {...props} />;
}
