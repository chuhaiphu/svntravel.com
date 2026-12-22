'use client';

import { generateSlug, TOUR_CATEGORY_HOME_POSITION_MAX } from '@svntravel/contract';
import { useId, useState } from 'react';
import { LuCopy, LuExternalLink } from 'react-icons/lu';

import { HomePositionSelect } from '@/components/cms/_shared/home-position-select/home-position-select';
import {
  ImageUpload,
  type ImageUploadPickerTrigger,
} from '@/components/cms/_shared/image-upload/image-upload';
import { CopyButton } from '@/components/primitive/copy-button/copy-button';
import { Hint } from '@/components/primitive/hint/hint';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { useToastContext } from '@/providers/toast-provider';
import { formatDate } from '@/utils/formatter/format-date';

import styles from './tour-category-info-section.module.css';

function narrowParentOptionList(
  parentOptionList: { value: string; label: string }[],
  searchTerm: string,
) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? parentOptionList.filter((option) => option.label.toLowerCase().includes(normalizedTerm))
    : parentOptionList;
}

interface TourCategoryInfoSectionProps {
  title: string;
  titleError?: string;
  slug: string;
  slugError?: string;
  mainImageUrl: string | null;
  parentValue: string;
  parentOptionList: { value: string; label: string }[];
  positionValue: string;
  positionOptionList: { value: string; label: string }[];
  homePosition: number | null;
  homePositionError?: string;
  updatedAt: string;
  disabled: boolean;
  onTitleChange: (title: string) => void;
  onSlugChange: (slug: string) => void;
  onParentChange: (parentValue: string) => void;
  onPositionChange: (positionValue: string) => void;
  onHomePositionChange: (homePosition: number | null) => void;
  mainImagePickerTrigger?: ImageUploadPickerTrigger;
  onMainImagePickerOpen?: () => void;
  onMainImageChange?: (imageUrl: string | null) => void;
}

export function TourCategoryInfoSection({
  title,
  titleError,
  slug,
  slugError,
  mainImageUrl,
  parentValue,
  parentOptionList,
  positionValue,
  positionOptionList,
  homePosition,
  homePositionError,
  updatedAt,
  disabled,
  onTitleChange,
  onSlugChange,
  onParentChange,
  onPositionChange,
  onHomePositionChange,
  mainImagePickerTrigger,
  onMainImagePickerOpen,
  onMainImageChange,
}: TourCategoryInfoSectionProps) {
  const { showToast } = useToastContext();
  const titleId = useId();
  const parentSelectId = useId();
  const positionSelectId = useId();
  const [parentSearchTerm, setParentSearchTerm] = useState('');
  const tourCategoryUrl = `${SITE_BASE_URL}/tours/categories/${slug}`;

  const narrowedParentOptionList = narrowParentOptionList(parentOptionList, parentSearchTerm);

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

  function handleCopyResult(isCopied: boolean) {
    showToast(
      isCopied
        ? { variant: 'success', description: 'Link copied.' }
        : { variant: 'error', description: 'Could not copy. Select the text and copy it.' },
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.body}>
        <div className={styles.imageField}>
          <ImageUpload
            size="xl"
            imageUrl={mainImageUrl}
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
              <span className={styles.addressText}>{tourCategoryUrl}</span>
              <Tooltip content="View page">
                <a
                  href={tourCategoryUrl}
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
                  content={tourCategoryUrl}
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
                <label className={styles.label} htmlFor={parentSelectId}>
                  Parent
                </label>
                <Hint ariaLabel="Explain the Parent field">
                  A category cannot move under itself or its own sub-categories.
                </Hint>
              </div>
              <SingleSelect
                searchable
                id={parentSelectId}
                ariaLabel="Parent"
                value={parentValue}
                onValueChange={onParentChange}
                options={narrowedParentOptionList}
                selectedOption={parentOptionList.find((option) => option.value === parentValue)}
                searchPlaceholder="Search by title"
                emptyMessage={
                  parentSearchTerm ? 'No matching results.' : 'No other tour categories.'
                }
                searchTerm={parentSearchTerm}
                onSearchTermChange={setParentSearchTerm}
                disabled={disabled}
                classNames={selectClassNames}
              />
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={positionSelectId}>
                  Position
                </label>
                <Hint ariaLabel="Explain the Position field">
                  1 is the first category under the chosen parent.
                </Hint>
              </div>
              <SingleSelect
                id={positionSelectId}
                ariaLabel="Position"
                value={positionValue}
                onValueChange={onPositionChange}
                options={positionOptionList}
                disabled={disabled}
                classNames={selectClassNames}
              />
            </div>

            <HomePositionSelect
              homePosition={homePosition}
              homePositionMax={TOUR_CATEGORY_HOME_POSITION_MAX}
              homePositionError={homePositionError}
              disabled={disabled}
              onHomePositionChange={onHomePositionChange}
              classNames={selectClassNames}
            />
          </div>

          <p className={styles.updated}>Updated {formatDate(updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
