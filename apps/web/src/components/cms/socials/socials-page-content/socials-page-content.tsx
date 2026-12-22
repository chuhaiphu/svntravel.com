'use client';

import {
  replaceSocialsSchema,
  SOCIAL_PLATFORM,
  type ReplaceSocialsRequest,
  type SiteSettingResponse,
  type SocialPlatform,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState, useTransition, type SubmitEvent } from 'react';
import { LuSave } from 'react-icons/lu';

import { replaceSocialsActionPrivate } from '@/actions/site-setting-actions';
import { Button } from '@/components/primitive/button/button';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { SocialPlatformDisplay } from '@/constants/site-setting-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './socials-page-content.module.css';

const SOCIAL_PLATFORM_LIST = Object.values(SOCIAL_PLATFORM);

type SocialFieldValues = Record<SocialPlatform, string>;

interface SocialsPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function SocialsPageContent({ siteSetting }: SocialsPageContentProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const savedSocialByPlatformMap = new Map(
    siteSetting.socials.map((social) => [social.platform, social]),
  );
  const generateSavedUrl = (platform: SocialPlatform) =>
    savedSocialByPlatformMap.get(platform)?.url ?? '';

  const validateSocialFields: FormValidator<
    SocialFieldValues,
    SocialPlatform,
    ReplaceSocialsRequest
  > = (values) => {
    const filledPlatformList = SOCIAL_PLATFORM_LIST.filter((platform) =>
      values[platform].trim(),
    );
    const result = replaceSocialsSchema.safeParse({
      value: filledPlatformList.map((platform) => ({
        id: savedSocialByPlatformMap.get(platform)?.id ?? `${platform}-link`,
        platform,
        url: values[platform].trim(),
        isActive: true,
      })),
    });
    if (result.success) return { success: true, data: result.data };

    const nextFieldErrors: FieldErrors<SocialPlatform> = {};
    for (const issue of result.error.issues) {
      const platform = filledPlatformList[Number(issue.path[1])];
      if (platform && !nextFieldErrors[platform]) nextFieldErrors[platform] = issue.message;
    }
    return { success: false, fieldErrors: nextFieldErrors };
  };

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    {
      [SOCIAL_PLATFORM.FACEBOOK]: generateSavedUrl(SOCIAL_PLATFORM.FACEBOOK),
      [SOCIAL_PLATFORM.INSTAGRAM]: generateSavedUrl(SOCIAL_PLATFORM.INSTAGRAM),
      [SOCIAL_PLATFORM.TIKTOK]: generateSavedUrl(SOCIAL_PLATFORM.TIKTOK),
      [SOCIAL_PLATFORM.GOOGLEMAP]: generateSavedUrl(SOCIAL_PLATFORM.GOOGLEMAP),
      [SOCIAL_PLATFORM.WHATSAPP]: generateSavedUrl(SOCIAL_PLATFORM.WHATSAPP),
      [SOCIAL_PLATFORM.ZALO]: generateSavedUrl(SOCIAL_PLATFORM.ZALO),
      [SOCIAL_PLATFORM.MESSENGER]: generateSavedUrl(SOCIAL_PLATFORM.MESSENGER),
      [SOCIAL_PLATFORM.VIATOR]: generateSavedUrl(SOCIAL_PLATFORM.VIATOR),
      [SOCIAL_PLATFORM.TRIPADVISOR]: generateSavedUrl(SOCIAL_PLATFORM.TRIPADVISOR),
    },
    validateSocialFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validateAll();
    if (!values) return;

    startTransition(async () => {
      const response = await replaceSocialsActionPrivate(values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Socials saved.' });
    });
  }

  const canUpdateSiteSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SITE_SETTING);
  const isDisabled = !canUpdateSiteSetting;
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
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
        <h2 className={styles.sectionTitle}>Social profiles</h2>

        {SOCIAL_PLATFORM_LIST.map((platform) => (
          <TextInput
            key={platform}
            label={SocialPlatformDisplay[platform]}
            name={platform}
            type="url"
            value={fieldValues[platform]}
            onChange={(event) => setFieldValue(platform, event.target.value)}
            error={fieldErrors[platform]}
            disabled={isDisabled}
            classNames={fieldClassNames}
          />
        ))}
      </section>
    </form>
  );
}
