import { TRAVELER_COUNT_MAX } from '@svntravel/contract';

import {
  NumberInput,
  type NumberInputClassNames,
  type NumberInputLabel,
} from '@/components/primitive/number-input/number-input';

import styles from './traveler-count-input.module.css';

type TravelerCountInputProps = NumberInputLabel & {
  value: number | null;
  onValueChange: (value: number | null) => void;
  min: number;
  error?: string;
  classNames?: Pick<NumberInputClassNames, 'wrapper' | 'label' | 'error'>;
};

export function TravelerCountInput({
  classNames,
  ...numberInputProps
}: TravelerCountInputProps) {
  return (
    <NumberInput
      {...numberInputProps}
      hasStepper
      max={TRAVELER_COUNT_MAX}
      format="integer"
      classNames={{
        ...classNames,
        field: styles.field,
        group: styles.group,
        decrement: styles.stepButton,
        input: styles.input,
        increment: styles.stepButton,
      }}
    />
  );
}
