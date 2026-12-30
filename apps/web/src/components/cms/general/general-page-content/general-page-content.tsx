'use client';

import {
  DAY_OF_WEEK,
  OPENING_HOURS_COUNT_MAX,
  trimToNull,
  updateSiteSettingSchema,
  type OpeningHoursSpecification,
  type SiteSettingResponse,
  type UpdateSiteSettingRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { LuEye, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import { updateSiteSettingActionPrivate } from '@/actions/site-setting-actions';
import { ImageUpload } from '@/components/cms/_shared/image-upload/image-upload';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { Button } from '@/components/primitive/button/button';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import { Hint } from '@/components/primitive/hint/hint';
import { MultiSelect } from '@/components/primitive/multi-select/multi-select';
import { Switch } from '@/components/primitive/switch/switch';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { TimeInput } from '@/components/primitive/time-input/time-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { DayOfWeekDisplay } from '@/constants/day-of-week-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './general-page-content.module.css';

type OpeningHoursRow = { rowKey: string } & OpeningHoursSpecification;

type GeneralFieldValues = {
  faviconUrl: string | null;
  logoUrl: string | null;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  maintenanceMode: boolean;
  openingHoursRowList: OpeningHoursRow[];
};

type GeneralFieldName = keyof GeneralFieldValues;

const DAY_OF_WEEK_OPTION_LIST = Object.values(DAY_OF_WEEK).map((dayOfWeek) => ({
  value: dayOfWeek,
  label: DayOfWeekDisplay[dayOfWeek],
}));

const validateGeneralFields: FormValidator<
  GeneralFieldValues,
  GeneralFieldName,
  UpdateSiteSettingRequest
> = (values) => {
  const result = updateSiteSettingSchema.safeParse({
    faviconUrl: values.faviconUrl,
    logoUrl: values.logoUrl,
    contactPhone: trimToNull(values.contactPhone),
    contactEmail: trimToNull(values.contactEmail),
    contactAddress: trimToNull(values.contactAddress),
    maintenanceMode: values.maintenanceMode,
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<GeneralFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as GeneralFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface GeneralPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function GeneralPageContent({ siteSetting }: GeneralPageContentProps) {
  const { can } = useCurrentActorContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const { showToast } = useToastContext();
  const maintenanceModeSwitchId = useId();
  const idPrefix = useId();
  const addOpeningHoursButtonId = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [openingHoursRowErrorMap, setOpeningHoursRowErrorMap] = useState<
    Record<string, string>
  >({});
  const [openingHoursListError, setOpeningHoursListError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    {
      faviconUrl: siteSetting.faviconUrl,
      logoUrl: siteSetting.logoUrl,
      contactPhone: siteSetting.contactPhone ?? '',
      contactEmail: siteSetting.contactEmail ?? '',
      contactAddress: siteSetting.contactAddress ?? '',
      maintenanceMode: siteSetting.maintenanceMode,
      openingHoursRowList: siteSetting.openingHours.map((openingHours, index) => ({
        rowKey: `opening-hours-${index}`,
        ...openingHours,
      })),
    },
    validateGeneralFields,
  );
  const { openingHoursRowList } = fieldValues;

  function handleImagePickerOpen(triggerId: string) {
    setPickerTriggerId(triggerId);
    setIsPickerOpen(true);
  }

  function handleMediaSelect(media: MediaPickerItem) {
    if (pickerTriggerId === 'faviconUrl' || pickerTriggerId === 'logoUrl') {
      setFieldValue(pickerTriggerId, media.url);
    }
  }

  const generateRemoveButtonId = (rowKey: string) => `${idPrefix}-remove-${rowKey}`;

  function handleAddOpeningHours() {
    setFieldValue('openingHoursRowList', [
      ...openingHoursRowList,
      { rowKey: crypto.randomUUID(), dayOfWeek: [], opens: '', closes: '' },
    ]);
  }

  function handleChangeOpeningHours(
    rowKey: string,
    change: Partial<OpeningHoursSpecification>,
  ) {
    setFieldValue(
      'openingHoursRowList',
      openingHoursRowList.map((row) => (row.rowKey === rowKey ? { ...row, ...change } : row)),
    );
  }

  function handleChangeDays(rowKey: string, valueList: string[]) {
    const dayOfWeekList = DAY_OF_WEEK_OPTION_LIST.filter((option) =>
      valueList.includes(option.value),
    ).map((option) => option.value);

    handleChangeOpeningHours(rowKey, { dayOfWeek: dayOfWeekList });
  }

  function handleRemoveOpeningHours(rowKey: string) {
    const removedIndex = openingHoursRowList.findIndex((row) => row.rowKey === rowKey);
    const nextRowList = openingHoursRowList.filter((row) => row.rowKey !== rowKey);
    const nextFocusRow = nextRowList[removedIndex] ?? nextRowList[removedIndex - 1];

    flushSync(() => setFieldValue('openingHoursRowList', nextRowList));
    document
      .getElementById(
        nextFocusRow ? generateRemoveButtonId(nextFocusRow.rowKey) : addOpeningHoursButtonId,
      )
      ?.focus();
    setOpeningHoursRowErrorMap((currentErrorMap) => {
      const { [rowKey]: removedError, ...restErrorMap } = currentErrorMap;
      void removedError;

      return restErrorMap;
    });
  }

  function validateOpeningHours(): OpeningHoursSpecification[] | null {
    const result = updateSiteSettingSchema.safeParse({
      openingHours: openingHoursRowList.map(({ dayOfWeek, opens, closes }) => ({
        dayOfWeek,
        opens,
        closes,
      })),
    });

    if (result.success) {
      setOpeningHoursRowErrorMap({});
      setOpeningHoursListError(null);
      return result.data.openingHours ?? [];
    }

    const nextRowErrorMap: Record<string, string> = {};
    let nextListError: string | null = null;

    for (const issue of result.error.issues) {
      const [, rowIndex] = issue.path;
      const row = typeof rowIndex === 'number' ? openingHoursRowList[rowIndex] : undefined;
      if (!row) {
        nextListError ??= issue.message;
        continue;
      }

      nextRowErrorMap[row.rowKey] ??= issue.message;
    }

    setOpeningHoursRowErrorMap(nextRowErrorMap);
    setOpeningHoursListError(nextListError);
    return null;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validateAll();
    const openingHours = validateOpeningHours();
    if (!values || !openingHours) return;

    startTransition(async () => {
      const response = await updateSiteSettingActionPrivate({ ...values, openingHours });

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      startTransition(() => reset());
      showToast({ variant: 'success', description: 'General settings saved.' });
    });
  }

  const canUpdateSiteSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SITE_SETTING);
  const isDisabled = !canUpdateSiteSetting || isPending;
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

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {canUpdateSiteSetting && (
        <div className={styles.actions}>
          <Button
            type="submit"
            isLoading={isPending}
            tone="brand"
            variant="solid"
            leftSection={<LuSave aria-hidden />}
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      )}

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <section className={styles.section}>
        <div className={styles.heading}>
          <h2 className={styles.sectionTitle}>Favicon</h2>
          <Hint ariaLabel="Explain the Favicon section">
            Shown in the browser tab next to the page title.
          </Hint>
        </div>

        <div className={styles.imageField}>
          <ImageUpload
            size="lg"
            imageUrl={fieldValues.faviconUrl}
            disabled={isDisabled}
            pickerTrigger={
              canUpdateSiteSetting ? { handle: pickerHandle, id: 'faviconUrl' } : undefined
            }
            onImagePickerOpen={
              canUpdateSiteSetting ? () => handleImagePickerOpen('faviconUrl') : undefined
            }
            onRemoveFile={
              canUpdateSiteSetting ? () => setFieldValue('faviconUrl', null) : undefined
            }
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Logo</h2>

        <ImageUpload
          size="lg"
          imageUrl={fieldValues.logoUrl}
          disabled={isDisabled}
          pickerTrigger={
            canUpdateSiteSetting ? { handle: pickerHandle, id: 'logoUrl' } : undefined
          }
          onImagePickerOpen={
            canUpdateSiteSetting ? () => handleImagePickerOpen('logoUrl') : undefined
          }
          onRemoveFile={canUpdateSiteSetting ? () => setFieldValue('logoUrl', null) : undefined}
        />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Contact</h2>

        <TextInput
          label="Hotline"
          type="tel"
          name="contactPhone"
          autoComplete="tel"
          value={fieldValues.contactPhone}
          onChange={(event) => setFieldValue('contactPhone', event.target.value)}
          error={fieldErrors.contactPhone}
          disabled={isDisabled}
          classNames={fieldClassNames}
        />

        <TextInput
          label="Email"
          type="email"
          name="contactEmail"
          autoComplete="email"
          value={fieldValues.contactEmail}
          onChange={(event) => setFieldValue('contactEmail', event.target.value)}
          error={fieldErrors.contactEmail}
          disabled={isDisabled}
          classNames={fieldClassNames}
        />

        <TextInput
          label="Address"
          name="contactAddress"
          autoComplete="street-address"
          value={fieldValues.contactAddress}
          onChange={(event) => setFieldValue('contactAddress', event.target.value)}
          error={fieldErrors.contactAddress}
          disabled={isDisabled}
          classNames={fieldClassNames}
        />
      </section>

      <section className={styles.section}>
        <header className={styles.header}>
          <h2 className={styles.sectionTitle}>Opening hours</h2>

          {canUpdateSiteSetting && (
            <Button
              id={addOpeningHoursButtonId}
              onClick={handleAddOpeningHours}
              disabled={isDisabled || openingHoursRowList.length >= OPENING_HOURS_COUNT_MAX}
              tone="brand"
              variant="text"
              leftSection={<LuPlus aria-hidden />}
            >
              Add hours
            </Button>
          )}
        </header>

        {openingHoursRowList.length === 0 ? (
          <p className={styles.empty}>No opening hours yet.</p>
        ) : (
          <ul className={styles.rowList} aria-label="Opening hours">
            {openingHoursRowList.map((row, index) => (
              <li key={row.rowKey} className={styles.openingHoursRow}>
                <div className={styles.rowFields}>
                  <MultiSelect
                    label="Days"
                    values={row.dayOfWeek}
                    onValuesChange={(valueList) => handleChangeDays(row.rowKey, valueList)}
                    options={DAY_OF_WEEK_OPTION_LIST}
                    placeholder="Select days"
                    required
                    disabled={isDisabled}
                    classNames={selectClassNames}
                  />

                  <TimeInput
                    label="Opens"
                    value={row.opens}
                    onValueChange={(value) =>
                      handleChangeOpeningHours(row.rowKey, { opens: value })
                    }
                    required
                    disabled={isDisabled}
                    classNames={fieldClassNames}
                  />

                  <TimeInput
                    label="Closes"
                    value={row.closes}
                    onValueChange={(value) =>
                      handleChangeOpeningHours(row.rowKey, { closes: value })
                    }
                    required
                    disabled={isDisabled}
                    classNames={fieldClassNames}
                  />

                  {canUpdateSiteSetting && (
                    <Tooltip content="Remove">
                      <Button
                        id={generateRemoveButtonId(row.rowKey)}
                        aria-label={`Remove opening hours ${index + 1}`}
                        onClick={() => handleRemoveOpeningHours(row.rowKey)}
                        disabled={isDisabled}
                        tone="danger"
                        variant="ghost"
                        size="icon"
                        leftSection={<LuTrash2 aria-hidden />}
                      />
                    </Tooltip>
                  )}
                </div>

                {openingHoursRowErrorMap[row.rowKey] && (
                  <span className={styles.error} role="alert">
                    {openingHoursRowErrorMap[row.rowKey]}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {openingHoursListError && (
          <span className={styles.error} role="alert">
            {openingHoursListError}
          </span>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Maintenance</h2>

        <div className={styles.field}>
          <div className={styles.switchField}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={maintenanceModeSwitchId}>
                Maintenance mode
              </label>
              <Hint ariaLabel="Explain the Maintenance mode switch">
                Visitors see the maintenance page while this is on.
              </Hint>
            </div>
            <Switch
              id={maintenanceModeSwitchId}
              checked={fieldValues.maintenanceMode}
              onCheckedChange={(checked) => setFieldValue('maintenanceMode', checked)}
              ariaLabel="Maintenance mode"
              disabled={isDisabled}
            />
          </div>
          {siteSetting.maintenanceMode && (
            <a
              href="/preview-site"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Preview site (opens in a new tab)"
              className={styles.previewLink}
            >
              <LuEye aria-hidden className={styles.previewLinkIcon} />
              Preview site
            </a>
          )}
        </div>
      </section>

      <MediaPickerFormDialog
        handle={pickerHandle}
        triggerId={pickerTriggerId}
        open={isPickerOpen}
        onOpenChange={(isOpen, triggerId) => {
          setPickerTriggerId(triggerId);
          setIsPickerOpen(isOpen);
        }}
        onSelect={handleMediaSelect}
      />
    </form>
  );
}
