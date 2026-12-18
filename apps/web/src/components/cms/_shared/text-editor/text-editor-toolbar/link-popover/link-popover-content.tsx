'use client';

import { richTextLinkHrefField } from '@svntravel/contract';
import type { SubmitEvent } from 'react';

import { Button } from '@/components/primitive/button/button';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FormValidator } from '@/hooks/use-form';

import styles from './link-popover-content.module.css';

type LinkFieldValues = {
  href: string;
};

type LinkFieldName = keyof LinkFieldValues;

const validateLinkFields: FormValidator<LinkFieldValues, LinkFieldName, string> = (values) => {
  const result = richTextLinkHrefField.safeParse(values.href.trim());
  if (result.success) return { success: true, data: result.data };

  return { success: false, fieldErrors: { href: result.error.issues[0]?.message } };
};

interface LinkPopoverContentProps {
  href: string | null;
  onApply: (href: string) => void;
  onRemove: () => void;
}

export function LinkPopoverContent({ href, onApply, onRemove }: LinkPopoverContentProps) {
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { href: href ?? '' },
    validateLinkFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();

    const nextHref = validateAll();
    if (nextHref) onApply(nextHref);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextInput
        label="URL"
        type="url"
        name="href"
        value={fieldValues.href}
        onChange={(event) => setFieldValue('href', event.target.value)}
        error={fieldErrors.href}
        required
        classNames={{
          wrapper: styles.field,
          label: styles.label,
          input: styles.input,
          error: styles.error,
        }}
      />

      <div className={styles.actions}>
        {href !== null && <Button onClick={onRemove}>Remove link</Button>}
        <Button type="submit" tone="brand" variant="solid">
          Apply
        </Button>
      </div>
    </form>
  );
}
