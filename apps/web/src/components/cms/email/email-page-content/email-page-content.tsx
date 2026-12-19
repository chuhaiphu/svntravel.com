'use client';

import {
  replaceSmtpSettingSchema,
  trimToNull,
  type ReplaceSmtpSettingRequest,
  type SmtpSettingResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { LuSave } from 'react-icons/lu';

import { replaceSmtpSettingActionPrivate } from '@/actions/smtp-setting-actions';
import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { PasswordInput } from '@/components/primitive/password-input/password-input';
import { Switch } from '@/components/primitive/switch/switch';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './email-page-content.module.css';
import { TestEmailSection } from './test-email-section/test-email-section';

interface SmtpSettingFieldValues {
  host: string;
  port: string;
  secure: boolean;
  username: string;
  password: string;
  fromName: string;
  fromEmail: string;
  receiveEmail: string;
}

type SmtpSettingFieldName = keyof SmtpSettingFieldValues;

const validateSmtpSettingFields: FormValidator<
  SmtpSettingFieldValues,
  SmtpSettingFieldName,
  ReplaceSmtpSettingRequest
> = (values) => {
  const result = replaceSmtpSettingSchema.safeParse({
    host: values.host,
    port: Number(values.port),
    secure: values.secure,
    username: values.username,
    password: values.password || undefined,
    fromName: values.fromName,
    fromEmail: values.fromEmail,
    receiveEmail: trimToNull(values.receiveEmail),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<SmtpSettingFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as SmtpSettingFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface EmailPageContentProps {
  smtpSetting: SmtpSettingResponse | null;
}

export function EmailPageContent({ smtpSetting }: EmailPageContentProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const secureSwitchId = useId();
  const receiveEmailId = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    {
      host: smtpSetting?.host ?? '',
      port: String(smtpSetting?.port ?? ''),
      secure: smtpSetting?.secure ?? false,
      username: smtpSetting?.username ?? '',
      password: '',
      fromName: smtpSetting?.fromName ?? '',
      fromEmail: smtpSetting?.fromEmail ?? '',
      receiveEmail: smtpSetting?.receiveEmail ?? '',
    },
    validateSmtpSettingFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validateAll();
    if (!values) return;

    startTransition(async () => {
      const response = await replaceSmtpSettingActionPrivate(values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Email settings saved.' });
      startTransition(() => setFieldValue('password', ''));
    });
  }

  const canUpdateSmtpSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SMTP_SETTING);
  const isDisabled = !canUpdateSmtpSetting;
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  return (
    <div className={styles.sections}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {canUpdateSmtpSetting && (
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
          <h2 className={styles.sectionTitle}>Server</h2>

          <div className={styles.row}>
            <TextInput
              label="Host"
              name="host"
              autoComplete="off"
              value={fieldValues.host}
              onChange={(event) => setFieldValue('host', event.target.value)}
              error={fieldErrors.host}
              required
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
            <TextInput
              label="Port"
              name="port"
              inputMode="numeric"
              value={fieldValues.port}
              onChange={(event) => setFieldValue('port', event.target.value)}
              error={fieldErrors.port}
              required
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>

          <div className={styles.row}>
            <TextInput
              label="Username"
              name="username"
              autoComplete="off"
              value={fieldValues.username}
              onChange={(event) => setFieldValue('username', event.target.value)}
              error={fieldErrors.username}
              required
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
            {/*
              The mail provider issues the SMTP password, which can exceed PASSWORD_MAX_LENGTH.
              maxLength={undefined} removes the maxlength attribute that PasswordInput sets.
            */}
            <PasswordInput
              label="Password"
              name="password"
              autoComplete="new-password"
              maxLength={undefined}
              value={fieldValues.password}
              onChange={(event) => setFieldValue('password', event.target.value)}
              error={fieldErrors.password}
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>

          <div className={styles.switchField}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={secureSwitchId}>
                Use SSL/TLS
              </label>
              <Hint ariaLabel="Explain the Use SSL/TLS switch">
                Turn on for port 465. Turn off for port 587.
              </Hint>
            </div>
            <Switch
              id={secureSwitchId}
              checked={fieldValues.secure}
              onCheckedChange={(checked) => setFieldValue('secure', checked)}
              ariaLabel="Use SSL/TLS"
              disabled={isDisabled}
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Sender</h2>

          <div className={styles.row}>
            <TextInput
              label="From name"
              name="fromName"
              value={fieldValues.fromName}
              onChange={(event) => setFieldValue('fromName', event.target.value)}
              error={fieldErrors.fromName}
              required
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
            <TextInput
              label="From email"
              name="fromEmail"
              type="email"
              value={fieldValues.fromEmail}
              onChange={(event) => setFieldValue('fromEmail', event.target.value)}
              error={fieldErrors.fromEmail}
              required
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Notifications</h2>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={receiveEmailId}>
                Receive email
              </label>
              <Hint ariaLabel="Explain the Receive email field">
                New contact form submissions, bookings and custom tour requests are sent to this
                address.
              </Hint>
            </div>
            <TextInput
              id={receiveEmailId}
              name="receiveEmail"
              type="email"
              value={fieldValues.receiveEmail}
              onChange={(event) => setFieldValue('receiveEmail', event.target.value)}
              error={fieldErrors.receiveEmail}
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>
        </section>
      </form>

      {canUpdateSmtpSetting && <TestEmailSection hasSavedSetting={smtpSetting !== null} />}
    </div>
  );
}
