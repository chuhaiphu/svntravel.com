'use client';

import { createPageSchema, type CreatePageRequest } from '@svntravel/contract';
import { useId, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './page-form-dialog-content.module.css';

export const PAGE_FORM_ID = 'page-form';

type PageFieldName = 'title';

interface PageFieldValues {
  title: string;
}

const validatePageFields: FormValidator<PageFieldValues, PageFieldName, CreatePageRequest> = (
  values,
) => {
  const result = createPageSchema.safeParse({ title: values.title });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<PageFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as PageFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface PageFormDialogContentProps {
  formError: string | null;
  onSubmit: (input: CreatePageRequest) => void;
}

export function PageFormDialogContent({ formError, onSubmit }: PageFormDialogContentProps) {
  const titleId = useId();
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { title: '' },
    validatePageFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();

    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form id={PAGE_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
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
          value={fieldValues.title}
          onChange={(event) => setFieldValue('title', event.target.value)}
          error={fieldErrors.title}
          required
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
    </form>
  );
}
