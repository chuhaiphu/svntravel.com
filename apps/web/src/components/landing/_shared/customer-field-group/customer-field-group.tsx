import {
  TextInput,
  type TextInputClassNames,
} from '@/components/primitive/text-input/text-input';
import type { FieldErrors } from '@/hooks/use-form';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './customer-field-group.module.css';

type CustomerFieldValues = {
  customerPhone: string;
  customerEmail: string;
  customerName: string;
};

type CustomerFieldName = keyof CustomerFieldValues;

interface CustomerFieldGroupProps {
  fieldValues: CustomerFieldValues;
  fieldErrors: FieldErrors<CustomerFieldName>;
  onFieldValueChange: (field: CustomerFieldName, value: string) => void;
  classNames?: TextInputClassNames;
}

export function CustomerFieldGroup({
  fieldValues,
  fieldErrors,
  onFieldValueChange,
  classNames,
}: CustomerFieldGroupProps) {
  return (
    <>
      <TextInput
        label="Phone / WhatsApp"
        name="customerPhone"
        type="tel"
        autoComplete="tel"
        required
        value={fieldValues.customerPhone}
        onChange={(event) => onFieldValueChange('customerPhone', event.target.value)}
        error={fieldErrors.customerPhone}
        classNames={classNames}
      />
      <TextInput
        label="Email"
        name="customerEmail"
        type="email"
        autoComplete="email"
        required
        value={fieldValues.customerEmail}
        onChange={(event) => onFieldValueChange('customerEmail', event.target.value)}
        error={fieldErrors.customerEmail}
        classNames={classNames}
      />
      <TextInput
        label="Full name"
        name="customerName"
        autoComplete="name"
        required
        value={fieldValues.customerName}
        onChange={(event) => onFieldValueChange('customerName', event.target.value)}
        error={fieldErrors.customerName}
        classNames={{
          ...classNames,
          wrapper: generateClassNames(classNames?.wrapper, styles.wideField),
        }}
      />
    </>
  );
}
