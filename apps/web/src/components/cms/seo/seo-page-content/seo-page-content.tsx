'use client';

import {
  trimToNull,
  updateSiteSettingSchema,
  type SiteSettingResponse,
  type UpdateSiteSettingRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { LuExternalLink, LuSave } from 'react-icons/lu';

import { updateSiteSettingActionPrivate } from '@/actions/site-setting-actions';
import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './seo-page-content.module.css';

type SeoFieldName = 'siteName' | 'seoTitle' | 'seoDescription';

type SeoFieldValues = Record<SeoFieldName, string>;

const validateSeoFields: FormValidator<
  SeoFieldValues,
  SeoFieldName,
  UpdateSiteSettingRequest
> = (values) => {
  const result = updateSiteSettingSchema.safeParse({
    siteName: trimToNull(values.siteName),
    seoTitle: trimToNull(values.seoTitle),
    seoDescription: trimToNull(values.seoDescription),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<SeoFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as SeoFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

const CRAWLER_FILE_LIST = [
  {
    name: 'sitemap.xml',
    href: `${SITE_BASE_URL}/sitemap.xml`,
    description:
      'Lists the home page, pages, tours, blogs and their categories for search engines.',
  },
  {
    name: 'robots.txt',
    href: `${SITE_BASE_URL}/robots.txt`,
    description: 'Lets search engines crawl every page.',
  },
];

interface SeoPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function SeoPageContent({ siteSetting }: SeoPageContentProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const siteNameId = useId();
  const seoTitleId = useId();
  const seoDescriptionId = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    {
      siteName: siteSetting.siteName ?? '',
      seoTitle: siteSetting.seoTitle ?? '',
      seoDescription: siteSetting.seoDescription ?? '',
    },
    validateSeoFields,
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
      showToast({ variant: 'success', description: 'SEO settings saved.' });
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
    <div className={styles.sections}>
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
          <h2 className={styles.sectionTitle}>Search appearance</h2>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={siteNameId}>
                Site name
              </label>
              <Hint ariaLabel="Explain the Site name field">
                The name Google shows for the site in search results.
              </Hint>
            </div>
            <TextInput
              id={siteNameId}
              name="siteName"
              maxLength={60}
              value={fieldValues.siteName}
              onChange={(event) => setFieldValue('siteName', event.target.value)}
              error={fieldErrors.siteName}
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={seoTitleId}>
                Home page title
              </label>
              <Hint ariaLabel="Explain the Home page title field">
                The title of the home page in search results and when the site is shared. Up to
                100 characters.
              </Hint>
            </div>
            <TextInput
              id={seoTitleId}
              name="seoTitle"
              maxLength={100}
              value={fieldValues.seoTitle}
              onChange={(event) => setFieldValue('seoTitle', event.target.value)}
              error={fieldErrors.seoTitle}
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={seoDescriptionId}>
                Meta description
              </label>
              <Hint ariaLabel="Explain the Meta description field">
                Search results shorten long descriptions to fit the screen, so describe the site
                in a sentence or two. Up to 300 characters.
              </Hint>
            </div>
            <Textarea
              id={seoDescriptionId}
              name="seoDescription"
              maxLength={300}
              rows={4}
              value={fieldValues.seoDescription}
              onChange={(event) => setFieldValue('seoDescription', event.target.value)}
              error={fieldErrors.seoDescription}
              disabled={isDisabled}
              classNames={{ ...fieldClassNames, input: styles.textarea }}
            />
          </div>
        </section>
      </form>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Crawling</h2>

        <ul className={styles.fileList}>
          {CRAWLER_FILE_LIST.map((crawlerFile) => (
            <li key={crawlerFile.name} className={styles.fileRow}>
              <a
                href={crawlerFile.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${crawlerFile.name} (opens in a new tab)`}
                className={styles.fileLink}
              >
                {crawlerFile.name}
                <LuExternalLink aria-hidden className={styles.fileLinkIcon} />
              </a>
              <Hint ariaLabel={`Explain the ${crawlerFile.name} link`}>
                {crawlerFile.description}
              </Hint>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
