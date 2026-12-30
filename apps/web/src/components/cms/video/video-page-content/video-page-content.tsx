'use client';

import {
  trimToNull,
  updateSiteSettingSchema,
  type SiteSettingResponse,
  type UpdateSiteSettingRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { LuSave } from 'react-icons/lu';

import { updateSiteSettingActionPrivate } from '@/actions/site-setting-actions';
import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './video-page-content.module.css';

type VideoFieldName = 'landingVideoUrl';

type VideoFieldValues = Record<VideoFieldName, string>;

const validateVideoFields: FormValidator<
  VideoFieldValues,
  VideoFieldName,
  UpdateSiteSettingRequest
> = (values) => {
  const result = updateSiteSettingSchema.safeParse({
    landingVideoUrl: trimToNull(values.landingVideoUrl),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<VideoFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as VideoFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface VideoPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function VideoPageContent({ siteSetting }: VideoPageContentProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const landingVideoUrlId = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    { landingVideoUrl: siteSetting.landingVideoUrl ?? '' },
    validateVideoFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validateAll();
    if (!values) return;

    startTransition(async () => {
      const response = await updateSiteSettingActionPrivate(values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      startTransition(() => reset());
      showToast({ variant: 'success', description: 'Video saved.' });
    });
  }

  const canUpdateSiteSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SITE_SETTING);
  const isDisabled = !canUpdateSiteSetting || isPending;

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
        <h2 className={styles.sectionTitle}>Video</h2>

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor={landingVideoUrlId}>
              YouTube link
            </label>
            <Hint ariaLabel="Explain the YouTube link field">
              Plays in the video section of the home page. Paste the link of one video.
            </Hint>
          </div>
          <TextInput
            id={landingVideoUrlId}
            name="landingVideoUrl"
            type="url"
            value={fieldValues.landingVideoUrl}
            onChange={(event) => setFieldValue('landingVideoUrl', event.target.value)}
            error={fieldErrors.landingVideoUrl}
            disabled={isDisabled}
            classNames={{
              wrapper: styles.field,
              input: styles.input,
              error: styles.error,
            }}
          />
        </div>
      </section>
    </form>
  );
}
