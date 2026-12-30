'use client';

import {
  createCustomTourRequestSchema,
  HOTEL_STAR_RATING_MAX,
  trimToNull,
  type CreateCustomTourRequestRequest,
  type Province,
  type TourCategoryResponse,
} from '@svntravel/contract';
import { useId, useRef, useState, useTransition, type SubmitEvent } from 'react';

import { createCustomTourRequestActionPublic } from '@/actions/custom-tour-request-actions';
import { CustomerFieldGroup } from '@/components/landing/_shared/customer-field-group/customer-field-group';
import { SendButton } from '@/components/landing/_shared/send-button/send-button';
import { TravelDateInput } from '@/components/landing/_shared/travel-date-input/travel-date-input';
import { TravelerCountInput } from '@/components/landing/_shared/traveler-count-input/traveler-count-input';
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from '@/components/landing/_shared/turnstile-widget/turnstile-widget';
import { Checkbox } from '@/components/primitive/checkbox/checkbox';
import { MultiSelect } from '@/components/primitive/multi-select/multi-select';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { RoomTypeOptions } from '@/constants/custom-tour-request-constants';
import { PROVINCE_OPTION_LIST } from '@/constants/province-constants';
import {
  ADULT_AGE_LABEL,
  CHILD_AGE_LABEL,
  DEPARTURE_DATE_TOO_EARLY_ERROR,
} from '@/constants/tour-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useToastContext } from '@/providers/toast-provider';
import { formatHotelStarRating } from '@/utils/formatter/format-hotel-star-rating';
import { generateCalendarDate } from '@/utils/generator/generate-calendar-date';
import { generateClassNames } from '@/utils/generator/generate-class-names';
import { generateMatchedProvinceOptionList } from '@/utils/generator/generate-matched-province-option-list';
import { parseProvinceList } from '@/utils/parser/parse-province-list';

import styles from './custom-tour-request-form.module.css';

const CUSTOM_TOUR_REQUEST_FORM_ACTION = 'custom_tour_request_form_submit';

const NO_PREFERENCE_OPTION = { value: 'NONE', label: 'No preference' };

const HOTEL_STAR_RATING_OPTION_LIST = [
  NO_PREFERENCE_OPTION,
  ...Array.from({ length: HOTEL_STAR_RATING_MAX }, (_, index) => {
    const hotelStarRating = index + 1;
    return { value: String(hotelStarRating), label: formatHotelStarRating(hotelStarRating) };
  }),
];

const ROOM_TYPE_OPTION_LIST = [NO_PREFERENCE_OPTION, ...RoomTypeOptions];

type CustomTourRequestFieldValues = {
  departureDate: string | null;
  returnDate: string | null;
  adultCount: number | null;
  childCount: number | null;
  provinces: Province[];
  tourCategoryIdList: string[];
  hotelStarRating: string;
  roomType: string;
  customerPhone: string;
  customerEmail: string;
  customerName: string;
  customerNote: string;
};

type CustomTourRequestFieldName = keyof CustomTourRequestFieldValues;

const INITIAL_FIELD_VALUES: CustomTourRequestFieldValues = {
  departureDate: null,
  returnDate: null,
  adultCount: 1,
  childCount: 0,
  provinces: [],
  tourCategoryIdList: [],
  hotelStarRating: NO_PREFERENCE_OPTION.value,
  roomType: NO_PREFERENCE_OPTION.value,
  customerPhone: '',
  customerEmail: '',
  customerName: '',
  customerNote: '',
};

const validateCustomTourRequestFields: FormValidator<
  CustomTourRequestFieldValues,
  CustomTourRequestFieldName,
  CreateCustomTourRequestRequest
> = (values) => {
  const hasHotelStarRating = values.hotelStarRating !== NO_PREFERENCE_OPTION.value;
  const hasRoomType = values.roomType !== NO_PREFERENCE_OPTION.value;
  const result = createCustomTourRequestSchema.safeParse({
    ...values,
    hotelStarRating: hasHotelStarRating ? Number(values.hotelStarRating) : null,
    roomType: hasRoomType ? values.roomType : null,
    customerNote: trimToNull(values.customerNote),
  });
  const today = generateCalendarDate(new Date());
  const isDepartureDateTooEarly =
    values.departureDate !== null && values.departureDate <= today;
  if (result.success && !isDepartureDateTooEarly) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<CustomTourRequestFieldName> = {};
  if (isDepartureDateTooEarly) nextFieldErrors.departureDate = DEPARTURE_DATE_TOO_EARLY_ERROR;
  const issueList = result.error?.issues ?? [];
  for (const issue of issueList) {
    const field = issue.path[0] as CustomTourRequestFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface CustomTourRequestFormProps {
  tourCategoryList: Pick<TourCategoryResponse, 'id' | 'title'>[];
  captchaSiteKey: string | null;
}

export function CustomTourRequestForm({
  tourCategoryList,
  captchaSiteKey,
}: CustomTourRequestFormProps) {
  const { showToast } = useToastContext();
  const tourStylesLabelId = useId();
  const [isPending, startTransition] = useTransition();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [provinceSearchTerm, setProvinceSearchTerm] = useState('');
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    INITIAL_FIELD_VALUES,
    validateCustomTourRequestFields,
  );

  const isVerifying = Boolean(captchaSiteKey) && !captchaToken;
  const wideFieldClassName = generateClassNames(styles.field, styles.wideField);
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };
  const selectClassNames = {
    wrapper: styles.field,
    label: styles.label,
    trigger: generateClassNames(styles.input, styles.trigger),
    content: styles.popup,
    option: styles.option,
  };

  function handleTourCategoryCheckedChange(tourCategoryId: string, checked: boolean) {
    const { tourCategoryIdList } = fieldValues;
    const nextTourCategoryIdList = checked
      ? [...tourCategoryIdList, tourCategoryId]
      : tourCategoryIdList.filter((currentId) => currentId !== tourCategoryId);
    setFieldValue('tourCategoryIdList', nextTourCategoryIdList);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const request = validateAll();
    if (!request) return;

    startTransition(async () => {
      const result = await createCustomTourRequestActionPublic({
        ...request,
        captchaToken: captchaToken ?? undefined,
      });
      turnstileRef.current?.reset();
      setCaptchaToken(null);

      if (result.success) {
        reset();
        showToast({
          variant: 'success',
          description:
            'Request sent. We will design a trip for your dates and contact you soon.',
        });
      } else {
        showToast({
          variant: 'error',
          title: 'Request not sent',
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
          <TravelDateInput
            label="Return date"
            name="returnDate"
            minDate={fieldValues.departureDate ?? undefined}
            value={fieldValues.returnDate}
            onValueChange={(returnDate) => setFieldValue('returnDate', returnDate)}
            error={fieldErrors.returnDate}
            classNames={fieldClassNames}
          />
          <TravelerCountInput
            label={`Adults (${ADULT_AGE_LABEL})`}
            min={1}
            value={fieldValues.adultCount}
            onValueChange={(adultCount) => setFieldValue('adultCount', adultCount)}
            error={fieldErrors.adultCount}
            classNames={fieldClassNames}
          />
          <TravelerCountInput
            label={`Children (${CHILD_AGE_LABEL})`}
            min={0}
            value={fieldValues.childCount}
            onValueChange={(childCount) => setFieldValue('childCount', childCount)}
            error={fieldErrors.childCount}
            classNames={fieldClassNames}
          />
        </div>

        <p className={styles.note}>
          Traveling with a child under 3? Tell us in Trip plans and special requests.
        </p>
      </section>

      <section className={styles.section} inert={isPending}>
        <h2 className={styles.title}>Your preferences</h2>

        <div className={styles.fieldGrid}>
          <MultiSelect
            searchable
            label="Destinations"
            values={fieldValues.provinces}
            onValuesChange={(values) => setFieldValue('provinces', parseProvinceList(values))}
            options={generateMatchedProvinceOptionList(provinceSearchTerm)}
            selectedOptions={PROVINCE_OPTION_LIST}
            searchTerm={provinceSearchTerm}
            onSearchTermChange={setProvinceSearchTerm}
            placeholder={NO_PREFERENCE_OPTION.label}
            searchPlaceholder="Search destinations"
            emptyMessage="No matching results."
            classNames={{
              ...selectClassNames,
              wrapper: wideFieldClassName,
              content: generateClassNames(styles.popup, styles.provincePopup),
              searchField: styles.searchField,
              emptyMessage: styles.emptyMessage,
              box: styles.box,
            }}
          />

          {tourCategoryList.length > 0 && (
            <div
              role="group"
              aria-labelledby={tourStylesLabelId}
              className={wideFieldClassName}
            >
              <span id={tourStylesLabelId} className={styles.label}>
                Tour styles
              </span>
              <div className={styles.checkboxGrid}>
                {tourCategoryList.map(({ id, title }) => (
                  <Checkbox
                    key={id}
                    label={title}
                    checked={fieldValues.tourCategoryIdList.includes(id)}
                    onCheckedChange={(checked) => handleTourCategoryCheckedChange(id, checked)}
                    classNames={{ wrapper: styles.checkbox, box: styles.box }}
                  />
                ))}
              </div>
            </div>
          )}

          <SingleSelect
            label="Hotel"
            value={fieldValues.hotelStarRating}
            onValueChange={(hotelStarRating) =>
              setFieldValue('hotelStarRating', hotelStarRating)
            }
            options={HOTEL_STAR_RATING_OPTION_LIST}
            classNames={selectClassNames}
          />
          <SingleSelect
            label="Room type"
            value={fieldValues.roomType}
            onValueChange={(roomType) => setFieldValue('roomType', roomType)}
            options={ROOM_TYPE_OPTION_LIST}
            classNames={selectClassNames}
          />
        </div>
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
            label="Trip plans and special requests"
            name="customerNote"
            rows={4}
            value={fieldValues.customerNote}
            onChange={(event) => setFieldValue('customerNote', event.target.value)}
            error={fieldErrors.customerNote}
            classNames={{ ...fieldClassNames, wrapper: wideFieldClassName }}
          />
        </div>
      </section>

      <div className={styles.footer}>
        {captchaSiteKey && (
          <TurnstileWidget
            ref={turnstileRef}
            siteKey={captchaSiteKey}
            action={CUSTOM_TOUR_REQUEST_FORM_ACTION}
            onTokenChange={setCaptchaToken}
          />
        )}
        <SendButton isVerifying={isVerifying} isPending={isPending} />
      </div>
    </form>
  );
}
