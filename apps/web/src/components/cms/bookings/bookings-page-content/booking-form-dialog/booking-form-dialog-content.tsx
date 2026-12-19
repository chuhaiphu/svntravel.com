'use client';

import {
  trimToNull,
  updateBookingSchema,
  type BookingResponse,
  type BookingStatus,
  type UpdateBookingRequest,
} from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { BookingStatusOptions } from '@/constants/booking-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './booking-form-dialog-content.module.css';

export const BOOKING_FORM_ID = 'booking-form';

type BookingFieldValues = {
  status: BookingStatus;
  staffNote: string;
};

type BookingFieldName = keyof BookingFieldValues;

const validateBookingFields: FormValidator<
  BookingFieldValues,
  BookingFieldName,
  UpdateBookingRequest
> = (values) => {
  const result = updateBookingSchema.safeParse({
    status: values.status,
    staffNote: trimToNull(values.staffNote),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<BookingFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as BookingFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface BookingFormDialogContentProps {
  booking: BookingResponse;
  formError: string | null;
  onSubmit: (input: UpdateBookingRequest) => void;
}

export function BookingFormDialogContent({
  booking,
  formError,
  onSubmit,
}: BookingFormDialogContentProps) {
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { status: booking.status, staffNote: booking.staffNote ?? '' },
    validateBookingFields,
  );

  function handleStatusChange(value: string) {
    const nextStatus = BookingStatusOptions.find((option) => option.value === value);
    if (nextStatus) setFieldValue('status', nextStatus.value);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form id={BOOKING_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      <SingleSelect
        label="Status"
        value={fieldValues.status}
        onValueChange={handleStatusChange}
        options={BookingStatusOptions}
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
