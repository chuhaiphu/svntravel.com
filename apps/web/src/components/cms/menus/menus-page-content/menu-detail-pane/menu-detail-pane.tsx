'use client';

import {
  trimToNull,
  updateMenuSchema,
  type MenuTreeResponse,
  type UpdateMenuRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, type SubmitEvent } from 'react';

import { Hint } from '@/components/primitive/hint/hint';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import {
  generateFlatTreeList,
  type FlatTreeNode,
} from '@/utils/generator/generate-flat-tree-list';
import { generateParentOptionList } from '@/utils/generator/generate-parent-option-list';
import { generatePositionOptionList } from '@/utils/generator/generate-position-option-list';

import styles from './menu-detail-pane.module.css';

export const MENU_DETAIL_FORM_ID = 'menu-detail-form';

type MenuFieldName = 'title' | 'customUrl' | 'parentValue' | 'positionValue';

type MenuFieldValues = Record<MenuFieldName, string>;

function narrowParentOptionList(
  parentOptionList: { value: string; label: string }[],
  searchTerm: string,
) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? parentOptionList.filter((option) => option.label.toLowerCase().includes(normalizedTerm))
    : parentOptionList;
}

const generateParentId = (parentValue: string) =>
  parentValue === ROOT_PARENT_OPTION.value ? null : parentValue;

interface MenuDetailPaneProps {
  menu: FlatTreeNode<MenuTreeResponse>;
  flatMenuList: FlatTreeNode<MenuTreeResponse>[];
  formError: string | null;
  onSubmit: (input: UpdateMenuRequest, onSuccess: () => void) => void;
}

export function MenuDetailPane({
  menu,
  flatMenuList,
  formError,
  onSubmit,
}: MenuDetailPaneProps) {
  const { can } = useCurrentActorContext();
  const titleId = useId();
  const customUrlId = useId();
  const parentSelectId = useId();
  const positionSelectId = useId();

  const hasChildren = menu.children.length > 0;
  const savedParentValue = menu.parentId ?? ROOT_PARENT_OPTION.value;
  const savedPosition = flatMenuList
    .filter((node) => node.parentId === menu.parentId)
    .findIndex((node) => node.id === menu.id);

  const [parentSearchTerm, setParentSearchTerm] = useState('');

  const validateMenuFields: FormValidator<MenuFieldValues, MenuFieldName, UpdateMenuRequest> = (
    values,
  ) => {
    // The URL field of an item with sub-items is disabled, so the saved URL stays as it is.
    const customUrl = hasChildren ? undefined : trimToNull(values.customUrl);
    const result = updateMenuSchema.safeParse({ title: values.title, customUrl });
    if (result.success) return { success: true, data: result.data };

    const nextFieldErrors: FieldErrors<MenuFieldName> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as MenuFieldName;
      if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
    }
    return { success: false, fieldErrors: nextFieldErrors };
  };

  const { fieldValues, fieldErrors, setFieldValue, setFieldValues, validateAll, reset } =
    useForm(
      {
        title: menu.title,
        customUrl: menu.customUrl ?? '',
        parentValue: savedParentValue,
        positionValue: String(savedPosition),
      },
      validateMenuFields,
    );
  const { parentValue, positionValue } = fieldValues;

  const calculateSiblingCount = (nextParentValue: string) =>
    flatMenuList.filter(
      (node) => node.parentId === generateParentId(nextParentValue) && node.id !== menu.id,
    ).length;

  const excludedIdSet = new Set([
    menu.id,
    ...generateFlatTreeList(menu.children).map((node) => node.id),
  ]);
  const allParentOptionList = generateParentOptionList(flatMenuList, excludedIdSet);
  const parentOptionList = narrowParentOptionList(allParentOptionList, parentSearchTerm);

  const positionOptionList = generatePositionOptionList(calculateSiblingCount(parentValue)).map(
    (position) => ({ value: String(position), label: String(position + 1) }),
  );

  function handleParentChange(nextParentValue: string) {
    const nextPosition =
      nextParentValue === savedParentValue
        ? savedPosition
        : calculateSiblingCount(nextParentValue);
    setFieldValues({ parentValue: nextParentValue, positionValue: String(nextPosition) });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = validateAll();
    if (!values) return;

    const isPlacementChanged =
      parentValue !== savedParentValue || Number(positionValue) !== savedPosition;

    onSubmit(
      isPlacementChanged
        ? {
            ...values,
            parentId: generateParentId(parentValue),
            position: Number(positionValue),
          }
        : values,
      () => reset(),
    );
  }

  const isDisabled = !can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.MENU);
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
    <form id={MENU_DETAIL_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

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
          disabled={isDisabled}
          classNames={fieldClassNames}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={customUrlId}>
            URL
          </label>
          {hasChildren && (
            <Hint ariaLabel="Explain the URL field">
              Items with sub-items open and close on the site, so this URL is not used.
            </Hint>
          )}
        </div>
        <TextInput
          id={customUrlId}
          name="customUrl"
          value={fieldValues.customUrl}
          onChange={(event) => setFieldValue('customUrl', event.target.value)}
          error={fieldErrors.customUrl}
          disabled={isDisabled || hasChildren}
          classNames={fieldClassNames}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={parentSelectId}>
            Parent
          </label>
          <Hint ariaLabel="Explain the Parent field">
            An item cannot move under itself or its own sub-items.
          </Hint>
        </div>
        <SingleSelect
          searchable
          id={parentSelectId}
          ariaLabel="Parent"
          value={parentValue}
          onValueChange={handleParentChange}
          options={parentOptionList}
          selectedOption={allParentOptionList.find((option) => option.value === parentValue)}
          searchPlaceholder="Search by title"
          emptyMessage={parentSearchTerm ? 'No matching results.' : 'No other menu items.'}
          searchTerm={parentSearchTerm}
          onSearchTermChange={setParentSearchTerm}
          disabled={isDisabled}
          classNames={selectClassNames}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={positionSelectId}>
            Position
          </label>
          <Hint ariaLabel="Explain the Position field">
            1 is the first item under the chosen parent.
          </Hint>
        </div>
        <SingleSelect
          id={positionSelectId}
          ariaLabel="Position"
          value={positionValue}
          onValueChange={(value) => setFieldValue('positionValue', value)}
          options={positionOptionList}
          disabled={isDisabled}
          classNames={selectClassNames}
        />
      </div>
    </form>
  );
}
