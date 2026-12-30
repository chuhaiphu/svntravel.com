'use client';

import { testSmtpSettingSchema, type TestSmtpSettingRequest } from '@svntravel/contract';
import { useId, useState, useTransition, type SubmitEvent } from 'react';

import { testSmtpSettingActionPrivate } from '@/actions/smtp-setting-actions';
import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { MailDeliveryFailureReasonDisplay } from '@/constants/mail-delivery-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';

import styles from './test-email-section.module.css';

type SmtpTestFieldName = 'email';

type SmtpTestFieldValues = Record<SmtpTestFieldName, string>;

const validateSmtpTestFields: FormValidator<
  SmtpTestFieldValues,
  SmtpTestFieldName,
  TestSmtpSettingRequest
> = (values) => {
  const result = testSmtpSettingSchema.safeParse({ email: values.email.trim() });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<SmtpTestFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as SmtpTestFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface TestEmailSectionProps {
  hasSavedSetting: boolean;
}

export function TestEmailSection({ hasSavedSetting }: TestEmailSectionProps) {
  const { getActor } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const sendToId = useId();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { email: getActor()?.email ?? '' },
    validateSmtpTestFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validateAll();
    if (!values) return;

    startTransition(async () => {
      const response = await testSmtpSettingActionPrivate(values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      if (!response.data.delivered) {
        const failureMessage = MailDeliveryFailureReasonDisplay[response.data.reason];
        startTransition(() => setFormError(failureMessage));
        return;
      }

      showToast({ variant: 'success', description: `Test email sent to ${values.email}.` });
    });
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Test email</h2>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor={sendToId}>
              Send to
              <RequiredMark />
            </label>
            <Hint ariaLabel="Explain the Send to field">
              {hasSavedSetting ? 'Sends with the saved settings.' : 'Save the settings first.'}
            </Hint>
          </div>
          <TextInput
            id={sendToId}
            name="email"
            type="email"
            autoComplete="email"
            value={fieldValues.email}
            onChange={(event) => setFieldValue('email', event.target.value)}
            error={fieldErrors.email}
            required
            disabled={isPending || !hasSavedSetting}
            classNames={{
              wrapper: styles.field,
              input: styles.input,
              error: styles.error,
            }}
          />
        </div>

        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}

        <div className={styles.actions}>
          <Button type="submit" isLoading={isPending} disabled={!hasSavedSetting}>
            {isPending ? 'Sending…' : 'Send test email'}
          </Button>
        </div>
      </form>
    </section>
  );
}
