'use client';

import {
  SingleSelect,
  type SelectClassNames,
} from '@/components/primitive/single-select/single-select';

const NOT_PINNED_OPTION = { value: 'NONE', label: 'Not pinned' };

const parseHomePosition = (value: string) =>
  value === NOT_PINNED_OPTION.value ? null : Number(value);

interface HomePositionSelectProps {
  homePosition: number | null;
  homePositionMax: number;
  homePositionError?: string;
  disabled: boolean;
  onHomePositionChange: (homePosition: number | null) => void;
  classNames?: SelectClassNames;
}

export function HomePositionSelect({
  homePosition,
  homePositionMax,
  homePositionError,
  disabled,
  onHomePositionChange,
  classNames,
}: HomePositionSelectProps) {
  // Example: a homePositionMax of 8 lists 'Not pinned', then '1' to '8'.
  const homePositionOptionList = [
    NOT_PINNED_OPTION,
    ...Array.from({ length: homePositionMax }, (_, index) => ({
      value: String(index + 1),
      label: String(index + 1),
    })),
  ];

  return (
    <SingleSelect
      label="Pin to home"
      value={homePosition === null ? NOT_PINNED_OPTION.value : String(homePosition)}
      onValueChange={(value) => onHomePositionChange(parseHomePosition(value))}
      options={homePositionOptionList}
      error={homePositionError}
      disabled={disabled}
      classNames={classNames}
    />
  );
}
