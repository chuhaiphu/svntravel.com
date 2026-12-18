'use client';

import {
  createArticleSchema,
  type ArticleKind,
  type CreateArticleRequest,
} from '@svntravel/contract';
import { useId, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';

import styles from './article-form-dialog-content.module.css';

export const ARTICLE_FORM_ID = 'article-form';

type ArticleFieldName = 'title';

interface ArticleFieldValues {
  kind: ArticleKind;
  title: string;
}

const validateArticleFields: FormValidator<
  ArticleFieldValues,
  ArticleFieldName,
  CreateArticleRequest
> = (values) => {
  const result = createArticleSchema.safeParse({ kind: values.kind, title: values.title });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<ArticleFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ArticleFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface ArticleFormDialogContentProps {
  kind: ArticleKind;
  formError: string | null;
  onSubmit: (input: CreateArticleRequest) => void;
}

export function ArticleFormDialogContent({
  kind,
  formError,
  onSubmit,
}: ArticleFormDialogContentProps) {
  const titleId = useId();
  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { kind, title: '' },
    validateArticleFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  return (
    <form id={ARTICLE_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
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
