'use client';

import {
  calculateBookingTotalPrice,
  createBookingSchema,
  trimToNull,
  type CreateBookingRequest,
} from '@svntravel/contract';
import { useRef, useState, useTransition, type SubmitEvent } from 'react';

import { createBookingActionPublic } from '@/actions/booking-actions';
import { CustomerFieldGroup } from '@/components/landing/_shared/customer-field-group/customer-field-group';
import { SendButton } from '@/components/landing/_shared/send-button/send-button';
import { TravelDateInput } from '@/components/landing/_shared/travel-date-input/travel-date-input';
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from '@/components/landing/_shared/turnstile-widget/turnstile-widget';
import { Textarea } from '@/components/primitive/textarea/textarea';
import {
  ADULT_AGE_LABEL,
  CHILD_AGE_LABEL,
  DEPARTURE_DATE_TOO_EARLY_ERROR,
} from '@/constants/tour-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useToastContext } from '@/providers/toast-provider';
import { formatPrice } from '@/utils/formatter/format-price';
import { generateCalendarDate } from '@/utils/generator/generate-calendar-date';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './booking-form.module.css';
import { TravelerRow } from './traveler-row/traveler-row';

const BOOKING_FORM_ACTION = 'booking_form_submit';

const createBookingFieldSchema = createBookingSchema.omit({ tourId: true });

type BookingRequestFields = Omit<CreateBookingRequest, 'tourId'>;

type BookingFieldValues = {
  departureDate: string | null;
  adultCount: number | null;
  childCount: number | null;
  customerPhone: string;
  customerEmail: string;
  customerName: string;
  customerNote: string;
};

type BookingFieldName = keyof BookingFieldValues;

const INITIAL_FIELD_VALUES: BookingFieldValues = {
  departureDate: null,
  adultCount: 1,
  childCount: 0,
  customerPhone: '',
  customerEmail: '',
  customerName: '',
  customerNote: '',
};

const validateBookingFields: FormValidator<
  BookingFieldValues,
  BookingFieldName,
  BookingRequestFields
> = (values) => {
  const result = createBookingFieldSchema.safeParse({
    ...values,
    customerNote: trimToNull(values.customerNote),
  });
  const today = generateCalendarDate(new Date());
  const isDepartureDateTooEarly =
    values.departureDate !== null && values.departureDate <= today;
  if (result.success && !isDepartureDateTooEarly) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<BookingFieldName> = {};
  if (isDepartureDateTooEarly) nextFieldErrors.departureDate = DEPARTURE_DATE_TOO_EARLY_ERROR;
  const issueList = result.error?.issues ?? [];
  for (const issue of issueList) {
    const field = issue.path[0] as BookingFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface BookingFormProps {
  tourId: string;
  adultPrice: number;
  discountPrice: number | null;
  childPrice: number | null;
  captchaSiteKey: string | null;
}

export function BookingForm({
  tourId,
  adultPrice,
  discountPrice,
  childPrice,
  captchaSiteKey,
}: BookingFormProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    INITIAL_FIELD_VALUES,
    validateBookingFields,
  );

  const adultUnitPrice = discountPrice ?? adultPrice;
  const totalPrice = calculateBookingTotalPrice({
    adultCount: fieldValues.adultCount ?? 0,
    childCount: fieldValues.childCount ?? 0,
    adultUnitPrice,
    childUnitPrice: childPrice,
  });
  const isVerifying = Boolean(captchaSiteKey) && !captchaToken;
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const request = validateAll();
    if (!request) return;

    startTransition(async () => {
      const result = await createBookingActionPublic({
        ...request,
        tourId,
        captchaToken: captchaToken ?? undefined,
      });
      turnstileRef.current?.reset();
      setCaptchaToken(null);

      if (result.success) {
        reset();
        showToast({
          variant: 'success',
          description: 'Booking sent. We will contact you soon to confirm your trip.',
        });
      } else {
        showToast({
          variant: 'error',
          title: 'Booking not sent',
          description: result.error,
        });
      }
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <section className={styles.section} inert={isPending}>
        <h2 className={styles.title}>Your trip</h2>

        <div className={styles.fieldGrid}>
          <TravelDateInput
            label="Departure date"
            name="departureDate"
            value={fieldValues.departureDate}
            onValueChange={(departureDate) => setFieldValue('departureDate', departureDate)}
            error={fieldErrors.departureDate}
            classNames={fieldClassNames}
          />
        </div>

        <ul className={styles.travelerList}>
          <li className={styles.travelerItem}>
            <TravelerRow
              name="Adults"
              ageLabel={ADULT_AGE_LABEL}
              unitPrice={adultUnitPrice}
              originalPrice={discountPrice === null ? undefined : adultPrice}
              countMin={1}
              count={fieldValues.adultCount}
              onCountChange={(adultCount) => setFieldValue('adultCount', adultCount)}
              countError={fieldErrors.adultCount}
            />
          </li>
          <li className={styles.travelerItem}>
            {childPrice === null ? (
              <p>
                Children
                <span className={styles.detail}>This tour can only be booked for adults.</span>
              </p>
            ) : (
              <TravelerRow
                name="Children"
                ageLabel={CHILD_AGE_LABEL}
                unitPrice={childPrice}
                countMin={0}
                count={fieldValues.childCount}
                onCountChange={(childCount) => setFieldValue('childCount', childCount)}
                countError={fieldErrors.childCount}
              />
            )}
          </li>
        </ul>

        {childPrice !== null && (
          <p className={styles.note}>
            Traveling with a child under 3? Tell us in Special requests.
          </p>
        )}

        <p className={styles.total}>
          Total
          <span className={styles.totalPrice}>₫{formatPrice(totalPrice)}</span>
        </p>
      </section>

      <section className={styles.section} inert={isPending}>
        <h2 className={styles.title}>Your information</h2>

        <div className={styles.fieldGrid}>
          <CustomerFieldGroup
            fieldValues={fieldValues}
            fieldErrors={fieldErrors}
            onFieldValueChange={setFieldValue}
            classNames={fieldClassNames}
          />
          <Textarea
            label="Special requests"
            name="customerNote"
            rows={4}
            value={fieldValues.customerNote}
            onChange={(event) => setFieldValue('customerNote', event.target.value)}
            error={fieldErrors.customerNote}
            classNames={{
              ...fieldClassNames,
              wrapper: generateClassNames(styles.field, styles.wideField),
            }}
          />
        </div>
      </section>

      <div className={styles.footer}>
        {captchaSiteKey && (
          <TurnstileWidget
            ref={turnstileRef}
            siteKey={captchaSiteKey}
            action={BOOKING_FORM_ACTION}
            onTokenChange={setCaptchaToken}
          />
        )}
        <SendButton isVerifying={isVerifying} isPending={isPending} />
      </div>
    </form>
  );
}
