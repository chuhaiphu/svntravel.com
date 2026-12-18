'use client';

import {
  createMenuSchema,
  trimToNull,
  type CreateMenuRequest,
  type MenuTreeResponse,
} from '@svntravel/contract';
import { useId, useState, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import type { FlatTreeNode } from '@/utils/generator/generate-flat-tree-list';
import { generateParentOptionList } from '@/utils/generator/generate-parent-option-list';

import styles from './menu-form-dialog-content.module.css';

export const MENU_FORM_ID = 'menu-form';

type MenuFieldName = 'title' | 'customUrl';

type MenuFieldValues = Record<MenuFieldName, string>;

const validateMenuFields: FormValidator<MenuFieldValues, MenuFieldName, CreateMenuRequest> = (
  values,
) => {
  const result = createMenuSchema.safeParse({
    title: values.title,
    customUrl: trimToNull(values.customUrl),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<MenuFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as MenuFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

function narrowParentOptionList(
  parentOptionList: { value: string; label: string }[],
  searchTerm: string,
) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? parentOptionList.filter((option) => option.label.toLowerCase().includes(normalizedTerm))
    : parentOptionList;
}

interface MenuFormDialogContentProps {
  flatMenuList: FlatTreeNode<MenuTreeResponse>[];
  formError: string | null;
  onSubmit: (input: CreateMenuRequest) => void;
}

export function MenuFormDialogContent({
  flatMenuList,
  formError,
  onSubmit,
}: MenuFormDialogContentProps) {
  const titleId = useId();
  const parentSelectId = useId();
  const [parentValue, setParentValue] = useState<string>(ROOT_PARENT_OPTION.value);
  const [parentSearchTerm, setParentSearchTerm] = useState('');

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { title: '', customUrl: '' },
    validateMenuFields,
  );

  const allParentOptionList = generateParentOptionList(flatMenuList, new Set());
  const parentOptionList = narrowParentOptionList(allParentOptionList, parentSearchTerm);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = validateAll();
    if (!values) return;

    const parentId = parentValue === ROOT_PARENT_OPTION.value ? null : parentValue;
    onSubmit({ ...values, parentId });
  }

  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  const selectClassNames = {
    trigger: styles.control,
    error: styles.error,
  };

  return (
    <form id={MENU_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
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
          classNames={fieldClassNames}
        />
      </div>

      <TextInput
        label="URL"
        name="customUrl"
        value={fieldValues.customUrl}
        onChange={(event) => setFieldValue('customUrl', event.target.value)}
        error={fieldErrors.customUrl}
        classNames={fieldClassNames}
      />

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={parentSelectId}>
            Parent
          </label>
          <Hint ariaLabel="Explain the Parent field">
            The new item goes last under its parent.
          </Hint>
        </div>
        <SingleSelect
          searchable
          id={parentSelectId}
          ariaLabel="Parent"
          value={parentValue}
          onValueChange={setParentValue}
          options={parentOptionList}
          selectedOption={allParentOptionList.find((option) => option.value === parentValue)}
          searchPlaceholder="Search by title"
          emptyMessage={parentSearchTerm ? 'No matching results.' : 'No menu items yet.'}
          searchTerm={parentSearchTerm}
          onSearchTermChange={setParentSearchTerm}
          classNames={selectClassNames}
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
