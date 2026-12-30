'use client';

import {
  replaceSocialsSchema,
  SOCIAL_PLATFORM,
  type ReplaceSocialsRequest,
  type SiteSettingResponse,
  type SocialPlatform,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { LuSave } from 'react-icons/lu';

import { replaceSocialsActionPrivate } from '@/actions/site-setting-actions';
import { Button } from '@/components/primitive/button/button';
import { DescriptionList } from '@/components/primitive/description-list/description-list';
import { Hint } from '@/components/primitive/hint/hint';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { SocialPlatformDisplay } from '@/constants/site-setting-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './socials-page-content.module.css';

const SOCIAL_PLATFORM_LIST = Object.values(SOCIAL_PLATFORM);

const WHATSAPP_LINK_HINT = (
  <div className={styles.hint}>
    <p>
      The WhatsApp icon of the website and the <strong>Inquire now</strong> button of every tour
      open this link. Leave the field empty to hide both.
    </p>
    <p>For the link to work, follow the rules defined in the following example:</p>
    <div>
      <p>
        <strong>With phone number 0912 345 678</strong>
      </p>
      <DescriptionList
        itemList={[
          { term: 'Start of the link', description: 'https://wa.me/' },
          { term: 'Country code of Vietnam', description: '84' },
          { term: 'Phone number without the first 0', description: '912345678' },
          { term: 'Link to enter', description: 'https://wa.me/84912345678' },
        ]}
        classNames={{ root: styles.example, item: styles.exampleRow }}
      />
    </div>
  </div>
);

type SocialFieldValues = Record<SocialPlatform, string>;

interface SocialsPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function SocialsPageContent({ siteSetting }: SocialsPageContentProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const idPrefix = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const savedSocialByPlatformMap = new Map(
    siteSetting.socials.map((social) => [social.platform, social]),
  );
  const generateSavedUrl = (platform: SocialPlatform) =>
    savedSocialByPlatformMap.get(platform)?.url ?? '';
  const generateFieldId = (platform: SocialPlatform) => `${idPrefix}-${platform}`;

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

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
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

      startTransition(() => reset());
      showToast({ variant: 'success', description: 'Socials saved.' });
    });
  }

  const canUpdateSiteSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SITE_SETTING);
  const isDisabled = !canUpdateSiteSetting || isPending;
  const fieldClassNames = {
    wrapper: styles.field,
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
          <div key={platform} className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={generateFieldId(platform)}>
                {SocialPlatformDisplay[platform]}
              </label>
              {platform === SOCIAL_PLATFORM.WHATSAPP && (
                <Hint ariaLabel="Explain the WhatsApp field">{WHATSAPP_LINK_HINT}</Hint>
              )}
            </div>
            <TextInput
              id={generateFieldId(platform)}
              name={platform}
              type="url"
              value={fieldValues[platform]}
              onChange={(event) => setFieldValue(platform, event.target.value)}
              error={fieldErrors[platform]}
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>
        ))}
      </section>
    </form>
  );
}
