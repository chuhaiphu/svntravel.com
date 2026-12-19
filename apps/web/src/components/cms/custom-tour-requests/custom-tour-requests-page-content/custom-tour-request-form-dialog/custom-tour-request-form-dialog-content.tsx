'use client';

import {
  trimToNull,
  updateCustomTourRequestSchema,
  type CustomTourRequestResponse,
  type CustomTourRequestStatus,
  type UpdateCustomTourRequestRequest,
} from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { CustomTourRequestStatusOptions } from '@/constants/custom-tour-request-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './custom-tour-request-form-dialog-content.module.css';

export const CUSTOM_TOUR_REQUEST_FORM_ID = 'custom-tour-request-form';

type CustomTourRequestFieldValues = {
  status: CustomTourRequestStatus;
  staffNote: string;
};

type CustomTourRequestFieldName = keyof CustomTourRequestFieldValues;

const validateCustomTourRequestFields: FormValidator<
  CustomTourRequestFieldValues,
  CustomTourRequestFieldName,
  UpdateCustomTourRequestRequest
> = (values) => {
  const result = updateCustomTourRequestSchema.safeParse({
    status: values.status,
    staffNote: trimToNull(values.staffNote),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<CustomTourRequestFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as CustomTourRequestFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface CustomTourRequestFormDialogContentProps {
  customTourRequest: CustomTourRequestResponse;
  formError: string | null;
  onSubmit: (input: UpdateCustomTourRequestRequest) => void;
}

export function CustomTourRequestFormDialogContent({
  customTourRequest,
  formError,
  onSubmit,
}: CustomTourRequestFormDialogContentProps) {
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { status: customTourRequest.status, staffNote: customTourRequest.staffNote ?? '' },
    validateCustomTourRequestFields,
  );

  function handleStatusChange(value: string) {
    const nextStatus = CustomTourRequestStatusOptions.find((option) => option.value === value);
    if (nextStatus) setFieldValue('status', nextStatus.value);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form
      id={CUSTOM_TOUR_REQUEST_FORM_ID}
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
    >
      <SingleSelect
        label="Status"
        value={fieldValues.status}
        onValueChange={handleStatusChange}
        options={CustomTourRequestStatusOptions}
        error={fieldErrors.status}
        classNames={{
          wrapper: styles.field,
          label: styles.label,
          trigger: styles.control,
          error: styles.error,
        }}
      />

      <Textarea
        label="Staff note"
        name="staffNote"
        rows={4}
        value={fieldValues.staffNote}
        onChange={(event) => setFieldValue('staffNote', event.target.value)}
        error={fieldErrors.staffNote}
        classNames={{
          wrapper: styles.field,
          label: styles.label,
          input: styles.textarea,
          error: styles.error,
        }}
      />

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
