'use client';

import {
  createContactSubmissionSchema,
  trimToNull,
  type CreateContactSubmissionRequest,
} from '@svntravel/contract';
import { useRef, useState, useTransition, type SubmitEvent } from 'react';

import { createContactSubmissionActionPublic } from '@/actions/contact-submission-actions';
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from '@/components/landing/_shared/turnstile-widget/turnstile-widget';
import { SubmitFormIcon } from '@/components/primitive/icon/submit-form-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useToastContext } from '@/providers/toast-provider';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './contact-form.module.css';

const CONTACT_FORM_ACTION = 'contact_form_submit';

type ContactFieldValues = {
  phone: string;
  email: string;
  name: string;
  message: string;
};

type ContactFieldName = keyof ContactFieldValues;

const INITIAL_FIELD_VALUES: ContactFieldValues = {
  phone: '',
  email: '',
  name: '',
  message: '',
};

const validateContactFields: FormValidator<
  ContactFieldValues,
  ContactFieldName,
  CreateContactSubmissionRequest
> = (values) => {
  const result = createContactSubmissionSchema.safeParse({
    phone: values.phone,
    email: values.email,
    name: values.name,
    message: trimToNull(values.message),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<ContactFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface ContactFormProps {
  captchaSiteKey: string | null;
}

export function ContactForm({ captchaSiteKey }: ContactFormProps) {
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    INITIAL_FIELD_VALUES,
    validateContactFields,
  );

  const isVerifying = Boolean(captchaSiteKey) && !captchaToken;
  const isLocked = isVerifying || isPending;
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };
  const wideFieldClassNames = {
    ...fieldClassNames,
    wrapper: generateClassNames(styles.field, styles.wideField),
  };

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const request = validateAll();
    if (!request) return;

    startTransition(async () => {
      const result = await createContactSubmissionActionPublic({
        ...request,
        captchaToken: captchaToken ?? undefined,
      });
      turnstileRef.current?.reset();
      setCaptchaToken(null);

      if (result.success) {
        reset();
        showToast({
          variant: 'success',
          description: 'Message sent. We will get back to you soon.',
        });
      } else {
        showToast({
          variant: 'error',
          title: 'Message not sent',
          description: result.error,
        });
      }
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fieldGrid}>
        <TextInput
          label="Phone / WhatsApp"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          value={fieldValues.phone}
          onChange={(event) => setFieldValue('phone', event.target.value)}
          error={fieldErrors.phone}
          classNames={fieldClassNames}
        />
        <TextInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={fieldValues.email}
          onChange={(event) => setFieldValue('email', event.target.value)}
          error={fieldErrors.email}
          classNames={fieldClassNames}
        />
        <TextInput
          label="Full name"
          name="name"
          autoComplete="name"
          required
          value={fieldValues.name}
          onChange={(event) => setFieldValue('name', event.target.value)}
          error={fieldErrors.name}
          classNames={wideFieldClassNames}
        />
        <Textarea
          label="Message"
          name="message"
          rows={4}
          value={fieldValues.message}
          onChange={(event) => setFieldValue('message', event.target.value)}
          error={fieldErrors.message}
          classNames={wideFieldClassNames}
        />
      </div>

      {captchaSiteKey && (
        <TurnstileWidget
          ref={turnstileRef}
          siteKey={captchaSiteKey}
          action={CONTACT_FORM_ACTION}
          onTokenChange={setCaptchaToken}
        />
      )}

      <button
        type="submit"
        className={styles.submit}
        disabled={isLocked}
        aria-busy={isPending || undefined}
      >
        <span className={styles.submitLabel}>{isVerifying ? 'Verifying…' : 'Send'}</span>
        {isLocked ? (
          <span className={styles.submitLoader}>
            <Loader />
          </span>
        ) : (
          <SubmitFormIcon className={styles.submitIcon} />
        )}
      </button>
    </form>
  );
}
