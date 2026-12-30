'use client';

import {
  generateSlug,
  TOUR_DURATION_DAYS_MAX,
  TOUR_DURATION_DAYS_MIN,
  TOUR_DURATION_DAYS_STEP,
  TOUR_HOME_POSITION_MAX,
  type EmbeddedTourCategoryResponse,
  type TourCategoryResponse,
  type TourResponse,
  type UserResponse,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState } from 'react';
import { LuCopy, LuExternalLink } from 'react-icons/lu';

import { HomePositionSelect } from '@/components/cms/_shared/home-position-select/home-position-select';
import {
  ImageUpload,
  type ImageUploadPickerTrigger,
} from '@/components/cms/_shared/image-upload/image-upload';
import { CopyButton } from '@/components/primitive/copy-button/copy-button';
import { Hint } from '@/components/primitive/hint/hint';
import { MultiSelect } from '@/components/primitive/multi-select/multi-select';
import { NumberInput } from '@/components/primitive/number-input/number-input';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import {
  SingleSelect,
  type SelectOption,
} from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { ADULT_AGE_LABEL, CHILD_AGE_LABEL } from '@/constants/tour-constants';
import { VisibilityOptions } from '@/constants/visibility-constants';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { formatDate } from '@/utils/formatter/format-date';
import { formatDurationDays } from '@/utils/formatter/format-duration-days';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';
import { generateTreeList } from '@/utils/generator/generate-tree-list';
import { generateTreeOptionList } from '@/utils/generator/generate-tree-option-list';

import styles from './tour-info-section.module.css';

function narrowTourCategoryOptionList(optionList: SelectOption[], searchTerm: string) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? optionList.filter((option) => option.label.toLowerCase().includes(normalizedTerm))
    : optionList;
}

function narrowUserList(userList: UserResponse[], searchTerm: string) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? userList.filter((user) =>
        [user.fullName, user.email].some((text) =>
          text?.toLowerCase().includes(normalizedTerm),
        ),
      )
    : userList;
}

const generateTourCategoryOption = (
  tourCategory: EmbeddedTourCategoryResponse,
): SelectOption => ({
  value: tourCategory.id,
  label: tourCategory.title,
});

const generateAuthorOption = (author: NonNullable<TourResponse['author']>): SelectOption => ({
  value: author.id,
  label: author.fullName ?? author.email,
});

const UNSET_OPTION_VALUE = 'NONE';

const DURATION_DAYS_OPTION_COUNT =
  (TOUR_DURATION_DAYS_MAX - TOUR_DURATION_DAYS_MIN) / TOUR_DURATION_DAYS_STEP + 1;

// Example: the 60 durations run 'Half day', '1 day', '1.5 days' and so on up to '30 days'.
const DURATION_DAYS_OPTION_LIST = [
  { value: UNSET_OPTION_VALUE, label: 'Not set' },
  ...Array.from({ length: DURATION_DAYS_OPTION_COUNT }, (_, index) => {
    const durationDays = TOUR_DURATION_DAYS_MIN + index * TOUR_DURATION_DAYS_STEP;
    return { value: String(durationDays), label: formatDurationDays(durationDays) };
  }),
];

// A select holds string values, so UNSET_OPTION_VALUE stands for a column left empty.
// Example: null maps to 'NONE', and 1.5 maps to '1.5'.
const generateOptionValue = (columnValue: number | null) =>
  columnValue === null ? UNSET_OPTION_VALUE : String(columnValue);

// Example: 'NONE' maps back to null, and '1.5' maps back to 1.5.
const parseOptionValue = (optionValue: string) =>
  optionValue === UNSET_OPTION_VALUE ? null : Number(optionValue);

interface TourInfoSectionProps {
  tourCategoryList: TourCategoryResponse[] | null;
  userList: UserResponse[] | null;
  title: string;
  titleError?: string;
  slug: string;
  slugError?: string;
  visibility: Visibility;
  author: TourResponse['author'];
  categories: TourResponse['categories'];
  authorUserId: string | null;
  tourCategoryIdList: string[];
  tourCategoryIdListError?: string;
  durationDays: number | null;
  durationDaysError?: string;
  homePosition: number | null;
  homePositionError?: string;
  adultPrice: number | null;
  adultPriceError?: string;
  discountPrice: number | null;
  discountPriceError?: string;
  childPrice: number | null;
  childPriceError?: string;
  mainImageUrl: string | null;
  updatedAt: string;
  disabled: boolean;
  onTitleChange: (title: string) => void;
  onSlugChange: (slug: string) => void;
  onVisibilityChange: (visibility: Visibility) => void;
  onAuthorUserIdChange?: (authorUserId: string) => void;
  onTourCategoryIdListChange: (tourCategoryIdList: string[]) => void;
  onDurationDaysChange: (durationDays: number | null) => void;
  onHomePositionChange: (homePosition: number | null) => void;
  onAdultPriceChange: (adultPrice: number | null) => void;
  onDiscountPriceChange: (discountPrice: number | null) => void;
  onChildPriceChange: (childPrice: number | null) => void;
  mainImagePickerTrigger?: ImageUploadPickerTrigger;
  onMainImagePickerOpen?: () => void;
  onMainImageChange?: (imageUrl: string | null) => void;
}

export function TourInfoSection({
  tourCategoryList,
  userList,
  title,
  titleError,
  slug,
  slugError,
  visibility,
  author,
  categories,
  authorUserId,
  tourCategoryIdList,
  tourCategoryIdListError,
  durationDays,
  durationDaysError,
  homePosition,
  homePositionError,
  adultPrice,
  adultPriceError,
  discountPrice,
  discountPriceError,
  childPrice,
  childPriceError,
  mainImageUrl,
  updatedAt,
  disabled,
  onTitleChange,
  onSlugChange,
  onVisibilityChange,
  onAuthorUserIdChange,
  onTourCategoryIdListChange,
  onDurationDaysChange,
  onHomePositionChange,
  onAdultPriceChange,
  onDiscountPriceChange,
  onChildPriceChange,
  mainImagePickerTrigger,
  onMainImagePickerOpen,
  onMainImageChange,
}: TourInfoSectionProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const titleId = useId();
  const authorSelectId = useId();
  const categorySelectId = useId();
  const adultPriceId = useId();
  const childPriceId = useId();
  const [authorSearchTerm, setAuthorSearchTerm] = useState('');
  const [categorySearchTerm, setCategorySearchTerm] = useState('');

  const tourUrl = `${SITE_BASE_URL}/tours/${slug}`;

  const tourCategoryTreeList = generateTreeList(tourCategoryList ?? []);
  const flatTourCategoryList = generateFlatTreeList(tourCategoryTreeList);
  const allTourCategoryOptionList = tourCategoryList
    ? generateTreeOptionList(flatTourCategoryList)
    : categories.map(generateTourCategoryOption);
  const tourCategoryOptionList = narrowTourCategoryOptionList(
    allTourCategoryOptionList,
    categorySearchTerm,
  );

  const canReadUser = can(PERMISSION_ACTION.READ, PERMISSION_RESOURCE.USER);
  const authorOptionList = narrowUserList(userList ?? [], authorSearchTerm).map(
    generateAuthorOption,
  );
  const selectedAuthor = userList?.find((user) => user.id === authorUserId) ?? author;

  function handleVisibilityChange(value: string) {
    const nextVisibility = VisibilityOptions.find((option) => option.value === value);
    if (nextVisibility) onVisibilityChange(nextVisibility.value);
  }

  function handleCopyResult(isCopied: boolean) {
    showToast(
      isCopied
        ? { variant: 'success', description: 'Link copied.' }
        : { variant: 'error', description: 'Could not copy. Select the text and copy it.' },
    );
  }

  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  const selectClassNames = {
    wrapper: styles.field,
    label: styles.label,
    trigger: styles.control,
    error: styles.error,
  };

  const priceClassNames = {
    wrapper: styles.field,
    label: styles.label,
    field: styles.priceField,
    input: styles.input,
    error: styles.error,
  };

  const currencyAdornment = <span className={styles.currency}>VND</span>;

  return (
    <section className={styles.section}>
      <div className={styles.body}>
        <div className={styles.imageField}>
          <ImageUpload
            size="xl"
            imageUrl={mainImageUrl}
            disabled={disabled}
            pickerTrigger={mainImagePickerTrigger}
            onImagePickerOpen={onMainImagePickerOpen}
            onRemoveFile={onMainImageChange ? () => onMainImageChange(null) : undefined}
          />
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={titleId}>
                Title
                <RequiredMark />
              </label>
              <Hint ariaLabel="Explain the Title field">Up to 100 characters.</Hint>
            </div>
            <TextInput
              id={titleId}
              name="title"
              maxLength={100}
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              error={titleError}
              required
              disabled={disabled}
              classNames={fieldClassNames}
            />
          </div>

          <div className={styles.field}>
            <TextInput
              label="URL"
              name="slug"
              value={slug}
              onChange={(event) => onSlugChange(event.target.value)}
              onBlur={() => onSlugChange(generateSlug(slug))}
              error={slugError}
              required
              disabled={disabled}
              classNames={fieldClassNames}
            />

            <div className={styles.address}>
              <span className={styles.addressText}>{tourUrl}</span>
              <Tooltip content="View page">
                <a
                  href={tourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View page"
                  className={styles.iconAction}
                >
                  <LuExternalLink aria-hidden />
                </a>
              </Tooltip>
              <Tooltip content="Copy link">
                <CopyButton
                  content={tourUrl}
                  onCopyResult={handleCopyResult}
                  aria-label="Copy link"
                  tone="brand"
                  variant="ghost"
                  leftSection={<LuCopy aria-hidden />}
                />
              </Tooltip>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={categorySelectId}>
                  Categories
                </label>
                {!disabled && !tourCategoryList && (
                  <Hint ariaLabel="Explain the Categories field">
                    The category list could not be loaded.
                  </Hint>
                )}
              </div>
              <MultiSelect
                searchable
                id={categorySelectId}
                ariaLabel="Categories"
                values={tourCategoryIdList}
                onValuesChange={onTourCategoryIdListChange}
                options={tourCategoryOptionList}
                selectedOptions={allTourCategoryOptionList}
                searchTerm={categorySearchTerm}
                onSearchTermChange={setCategorySearchTerm}
                searchPlaceholder="Search by title"
                placeholder="Select categories"
                emptyMessage={
                  categorySearchTerm ? 'No matching results.' : 'No tour categories yet.'
                }
                error={tourCategoryIdListError}
                disabled={disabled || !tourCategoryList}
                classNames={selectClassNames}
              />
            </div>

            <SingleSelect
              label="Status"
              value={visibility}
              onValueChange={handleVisibilityChange}
              options={VisibilityOptions}
              disabled={disabled}
              classNames={selectClassNames}
            />

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={authorSelectId}>
                  Author
                </label>
                {onAuthorUserIdChange && !userList && (
                  <Hint ariaLabel="Explain the Author field">
                    {canReadUser
                      ? 'The user list could not be loaded.'
                      : 'You need permission to view users to change the author.'}
                  </Hint>
                )}
              </div>
              <SingleSelect
                searchable
                id={authorSelectId}
                ariaLabel="Author"
                value={authorUserId ?? ''}
                onValueChange={(value) => onAuthorUserIdChange?.(value)}
                options={authorOptionList}
                selectedOption={
                  selectedAuthor ? generateAuthorOption(selectedAuthor) : undefined
                }
                searchTerm={authorSearchTerm}
                onSearchTermChange={setAuthorSearchTerm}
                emptyMessage={authorSearchTerm ? 'No matching results.' : 'No options yet.'}
                searchPlaceholder="Search by name or email"
                placeholder="Select an author"
                disabled={disabled || !userList}
                classNames={selectClassNames}
              />
            </div>

            <HomePositionSelect
              homePosition={homePosition}
              homePositionMax={TOUR_HOME_POSITION_MAX}
              homePositionError={homePositionError}
              disabled={disabled}
              onHomePositionChange={onHomePositionChange}
              classNames={selectClassNames}
            />
          </div>

          <div className={styles.row}>
            <SingleSelect
              label="Duration"
              value={generateOptionValue(durationDays)}
              onValueChange={(value) => onDurationDaysChange(parseOptionValue(value))}
              options={DURATION_DAYS_OPTION_LIST}
              error={durationDaysError}
              disabled={disabled}
              classNames={selectClassNames}
            />

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={adultPriceId}>
                  Adult price
                </label>
                <Hint ariaLabel="Explain the Adult price field">
                  The price for one adult, {ADULT_AGE_LABEL}. Only public tours with an adult
                  price accept bookings.
                </Hint>
              </div>
              <NumberInput
                id={adultPriceId}
                ariaLabel="Adult price"
                format="integer"
                value={adultPrice}
                onValueChange={onAdultPriceChange}
                error={adultPriceError}
                disabled={disabled}
                adornment={currencyAdornment}
                classNames={priceClassNames}
              />
            </div>

            <NumberInput
              label="Discount price"
              format="integer"
              value={discountPrice}
              onValueChange={onDiscountPriceChange}
              error={discountPriceError}
              disabled={disabled}
              adornment={currencyAdornment}
              classNames={priceClassNames}
            />

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={childPriceId}>
                  Child price
                </label>
                <Hint ariaLabel="Explain the Child price field">
                  The price for one child, {CHILD_AGE_LABEL}. Enter 0 if children travel free.
                  Leave it empty to accept adults only.
                </Hint>
              </div>
              <NumberInput
                id={childPriceId}
                ariaLabel="Child price"
                format="integer"
                value={childPrice}
                onValueChange={onChildPriceChange}
                error={childPriceError}
                disabled={disabled}
                adornment={currencyAdornment}
                classNames={priceClassNames}
              />
            </div>
          </div>

          <p className={styles.updated}>Updated {formatDate(updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
