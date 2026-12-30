'use client';

import {
  generateSlug,
  type ArticleCategoryResponse,
  type ArticleKind,
  type ArticleResponse,
  type EmbeddedArticleCategoryResponse,
  type UserResponse,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState } from 'react';
import { LuCopy, LuExternalLink } from 'react-icons/lu';

import {
  ImageUpload,
  type ImageUploadPickerTrigger,
} from '@/components/cms/_shared/image-upload/image-upload';
import { CopyButton } from '@/components/primitive/copy-button/copy-button';
import { Hint } from '@/components/primitive/hint/hint';
import { MultiSelect } from '@/components/primitive/multi-select/multi-select';
import { RequiredMark } from '@/components/primitive/required-mark/required-mark';
import {
  SingleSelect,
  type SelectOption,
} from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { SITE_BASE_URL } from '@/constants/app-constants';
import {
  ArticleKindDisplay,
  LANDING_ARTICLES_PATH_BY_ARTICLE_KIND,
} from '@/constants/article-constants';
import { VisibilityOptions } from '@/constants/visibility-constants';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { formatDate } from '@/utils/formatter/format-date';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';
import { generateTreeList } from '@/utils/generator/generate-tree-list';
import { generateTreeOptionList } from '@/utils/generator/generate-tree-option-list';

import styles from './article-info-section.module.css';

function narrowArticleCategoryOptionList(optionList: SelectOption[], searchTerm: string) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? optionList.filter((option) => option.label.toLowerCase().includes(normalizedTerm))
    : optionList;
}

function narrowUserList(userList: UserResponse[], searchTerm: string) {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  return normalizedTerm
    ? userList.filter((user) =>
        [user.fullName, user.email].some((text) =>
          text?.toLowerCase().includes(normalizedTerm),
        ),
      )
    : userList;
}

const generateArticleCategoryOption = (
  articleCategory: EmbeddedArticleCategoryResponse,
): SelectOption => ({
  value: articleCategory.id,
  label: articleCategory.title,
});

const generateAuthorOption = (
  author: NonNullable<ArticleResponse['author']>,
): SelectOption => ({
  value: author.id,
  label: author.fullName ?? author.email,
});

interface ArticleInfoSectionProps {
  kind: ArticleKind;
  articleCategoryList: ArticleCategoryResponse[] | null;
  userList: UserResponse[] | null;
  title: string;
  titleError?: string;
  slug: string;
  slugError?: string;
  visibility: Visibility;
  author: ArticleResponse['author'];
  categories: ArticleResponse['categories'];
  authorUserId: string | null;
  articleCategoryIdList: string[];
  articleCategoryIdListError?: string;
  mainImageUrl: string | null;
  updatedAt: string;
  disabled: boolean;
  onTitleChange: (title: string) => void;
  onSlugChange: (slug: string) => void;
  onVisibilityChange: (visibility: Visibility) => void;
  onAuthorUserIdChange?: (authorUserId: string) => void;
  onArticleCategoryIdListChange: (articleCategoryIdList: string[]) => void;
  mainImagePickerTrigger?: ImageUploadPickerTrigger;
  onMainImagePickerOpen?: () => void;
  onMainImageChange?: (imageUrl: string | null) => void;
}

export function ArticleInfoSection({
  kind,
  articleCategoryList,
  userList,
  title,
  titleError,
  slug,
  slugError,
  visibility,
  author,
  categories,
  authorUserId,
  articleCategoryIdList,
  articleCategoryIdListError,
  mainImageUrl,
  updatedAt,
  disabled,
  onTitleChange,
  onSlugChange,
  onVisibilityChange,
  onAuthorUserIdChange,
  onArticleCategoryIdListChange,
  mainImagePickerTrigger,
  onMainImagePickerOpen,
  onMainImageChange,
}: ArticleInfoSectionProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const titleId = useId();
  const authorSelectId = useId();
  const categorySelectId = useId();
  const [authorSearchTerm, setAuthorSearchTerm] = useState('');
  const [categorySearchTerm, setCategorySearchTerm] = useState('');

  const kindLabel = ArticleKindDisplay[kind];
  const kindLower = kindLabel.toLowerCase();
  const articleUrl = `${SITE_BASE_URL}${LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/${slug}`;

  const articleCategoryTreeList = generateTreeList(articleCategoryList ?? []);
  const flatArticleCategoryList = generateFlatTreeList(articleCategoryTreeList);
  const allArticleCategoryOptionList = articleCategoryList
    ? generateTreeOptionList(flatArticleCategoryList)
    : categories.map(generateArticleCategoryOption);
  const articleCategoryOptionList = narrowArticleCategoryOptionList(
    allArticleCategoryOptionList,
    categorySearchTerm,
  );

  const canReadUser = can(PERMISSION_ACTION.READ, PERMISSION_RESOURCE.USER);
  const authorOptionList = narrowUserList(userList ?? [], authorSearchTerm).map(
    generateAuthorOption,
  );
  const selectedAuthor = userList?.find((user) => user.id === authorUserId) ?? author;

  function handleVisibilityChange(value: string) {
    const nextVisibility = VisibilityOptions.find((option) => option.value === value);
    if (nextVisibility) onVisibilityChange(nextVisibility.value);
  }

  function handleCopyResult(isCopied: boolean) {
    showToast(
      isCopied
        ? { variant: 'success', description: 'Link copied.' }
        : { variant: 'error', description: 'Could not copy. Select the text and copy it.' },
    );
  }

  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  const selectClassNames = {
    wrapper: styles.field,
    label: styles.label,
    trigger: styles.control,
    error: styles.error,
  };

  return (
    <section className={styles.section}>
      <div className={styles.body}>
        <div className={styles.imageField}>
          <ImageUpload
            size="xl"
            imageUrl={mainImageUrl}
            disabled={disabled}
            pickerTrigger={mainImagePickerTrigger}
            onImagePickerOpen={onMainImagePickerOpen}
            onRemoveFile={onMainImageChange ? () => onMainImageChange(null) : undefined}
          />
        </div>

        <div className={styles.fields}>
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
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              error={titleError}
              required
              disabled={disabled}
              classNames={fieldClassNames}
            />
          </div>

          <div className={styles.field}>
            <TextInput
              label="URL"
              name="slug"
              value={slug}
              onChange={(event) => onSlugChange(event.target.value)}
              onBlur={() => onSlugChange(generateSlug(slug))}
              error={slugError}
              required
              disabled={disabled}
              classNames={fieldClassNames}
            />

            <div className={styles.address}>
              <span className={styles.addressText}>{articleUrl}</span>
              <Tooltip content="View page">
                <a
                  href={articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View page"
                  className={styles.iconAction}
                >
                  <LuExternalLink aria-hidden />
                </a>
              </Tooltip>
              <Tooltip content="Copy link">
                <CopyButton
                  content={articleUrl}
                  onCopyResult={handleCopyResult}
                  aria-label="Copy link"
                  tone="brand"
                  variant="ghost"
                  leftSection={<LuCopy aria-hidden />}
                />
              </Tooltip>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={categorySelectId}>
                  Categories
                </label>
                {!disabled && !articleCategoryList && (
                  <Hint ariaLabel="Explain the Categories field">
                    The category list could not be loaded.
                  </Hint>
                )}
              </div>
              <MultiSelect
                searchable
                id={categorySelectId}
                ariaLabel="Categories"
                values={articleCategoryIdList}
                onValuesChange={onArticleCategoryIdListChange}
                options={articleCategoryOptionList}
                selectedOptions={allArticleCategoryOptionList}
                searchTerm={categorySearchTerm}
                onSearchTermChange={setCategorySearchTerm}
                searchPlaceholder="Search by title"
                placeholder="Select categories"
                emptyMessage={
                  categorySearchTerm
                    ? 'No matching results.'
                    : `No ${kindLower} categories yet.`
                }
                error={articleCategoryIdListError}
                disabled={disabled || !articleCategoryList}
                classNames={selectClassNames}
              />
            </div>

            <SingleSelect
              label="Status"
              value={visibility}
              onValueChange={handleVisibilityChange}
              options={VisibilityOptions}
              disabled={disabled}
              classNames={selectClassNames}
            />

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor={authorSelectId}>
                  Author
                </label>
                {onAuthorUserIdChange && !userList && (
                  <Hint ariaLabel="Explain the Author field">
                    {canReadUser
                      ? 'The user list could not be loaded.'
                      : 'You need permission to view users to change the author.'}
                  </Hint>
                )}
              </div>
              <SingleSelect
                searchable
                id={authorSelectId}
                ariaLabel="Author"
                value={authorUserId ?? ''}
                onValueChange={(value) => onAuthorUserIdChange?.(value)}
                options={authorOptionList}
                selectedOption={
                  selectedAuthor ? generateAuthorOption(selectedAuthor) : undefined
                }
                searchTerm={authorSearchTerm}
                onSearchTermChange={setAuthorSearchTerm}
                emptyMessage={authorSearchTerm ? 'No matching results.' : 'No options yet.'}
                searchPlaceholder="Search by name or email"
                placeholder="Select an author"
                disabled={disabled || !userList}
                classNames={selectClassNames}
              />
            </div>
          </div>

          <p className={styles.updated}>Updated {formatDate(updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
