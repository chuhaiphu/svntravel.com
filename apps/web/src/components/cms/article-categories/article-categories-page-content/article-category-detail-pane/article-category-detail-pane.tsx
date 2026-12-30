'use client';

import {
  updateArticleCategorySchema,
  type ArticleCategoryResponse,
  type ArticleKind,
  type BlockPosition,
  type RichTextDocument,
  type UpdateArticleCategoryRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION } from '@svntravel/permission';
import { useRef, useState, type SubmitEvent } from 'react';

import { AdditionalImagesSection } from '@/components/cms/_shared/additional-images-section/additional-images-section';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { SeoPreviewSection } from '@/components/cms/_shared/seo-preview-section/seo-preview-section';
import type { TextEditorHandle } from '@/components/cms/_shared/text-editor/text-editor';
import { VideoEditorSection } from '@/components/cms/_shared/video-editor-section/video-editor-section';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import { SITE_BASE_URL } from '@/constants/app-constants';
import {
  LANDING_ARTICLES_PATH_BY_ARTICLE_KIND,
  PERMISSION_RESOURCE_BY_ARTICLE_KIND,
} from '@/constants/article-constants';
import { ROOT_PARENT_OPTION } from '@/constants/tree-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { generateAdditionalMedia } from '@/utils/generator/generate-additional-media';
import { generateAdditionalMediaFieldName } from '@/utils/generator/generate-additional-media-field-name';
import { generateAdditionalMediaFieldValues } from '@/utils/generator/generate-additional-media-field-values';
import {
  generateFlatTreeList,
  type FlatTreeNode,
} from '@/utils/generator/generate-flat-tree-list';
import { generateParentOptionList } from '@/utils/generator/generate-parent-option-list';
import { generatePositionOptionList } from '@/utils/generator/generate-position-option-list';
import type { TreeNode } from '@/utils/generator/generate-tree-list';

import { ArticleCategoryContentSection } from './article-category-content-section/article-category-content-section';
import styles from './article-category-detail-pane.module.css';
import { ArticleCategoryInfoSection } from './article-category-info-section/article-category-info-section';

export const ARTICLE_CATEGORY_DETAIL_FORM_ID = 'article-category-detail-form';

const ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX = 'additionalImageUrls-';
const CONTENT_TRIGGER_ID = 'content';

const generateAdditionalImageIndex = (triggerId: string | null) =>
  triggerId?.startsWith(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX)
    ? Number(triggerId.slice(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX.length))
    : null;

const generateAdditionalImageTriggerId = (imageIndex: number) =>
  `${ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX}${imageIndex}`;

type ArticleCategoryFieldValues = {
  title: string;
  slug: string;
  content: RichTextDocument | null;
  mainImageUrl: string | null;
  additionalImageUrls: string[];
  additionalImagesPosition: BlockPosition;
  videoUrl: string;
  videoThumbnailUrl: string | null;
  videoPosition: BlockPosition;
  parentValue: string;
  positionValue: string;
};

type ArticleCategoryFieldName = keyof ArticleCategoryFieldValues;

const validateArticleCategoryFields: FormValidator<
  ArticleCategoryFieldValues,
  ArticleCategoryFieldName,
  UpdateArticleCategoryRequest
> = (values) => {
  const {
    title,
    slug,
    content,
    mainImageUrl,
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
  } = values;
  const additionalMedia = generateAdditionalMedia({
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
  });
  const result = updateArticleCategorySchema.safeParse({
    title,
    slug,
    content,
    mainImageUrl,
    additionalMedia,
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<ArticleCategoryFieldName> = {};
  for (const issue of result.error.issues) {
    const additionalMediaFieldName = generateAdditionalMediaFieldName(issue.path);
    const field = (additionalMediaFieldName ?? issue.path[0]) as ArticleCategoryFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

const generateParentId = (parentValue: string) =>
  parentValue === ROOT_PARENT_OPTION.value ? null : parentValue;

interface ArticleCategoryDetailPaneProps {
  kind: ArticleKind;
  articleCategory: FlatTreeNode<TreeNode<ArticleCategoryResponse>>;
  flatArticleCategoryList: FlatTreeNode<TreeNode<ArticleCategoryResponse>>[];
  formError: string | null;
  onSubmit: (input: UpdateArticleCategoryRequest, onSuccess: () => void) => void;
}

export function ArticleCategoryDetailPane({
  kind,
  articleCategory,
  flatArticleCategoryList,
  formError,
  onSubmit,
}: ArticleCategoryDetailPaneProps) {
  const { can } = useCurrentActorContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const contentEditorRef = useRef<TextEditorHandle>(null);

  const savedParentValue = articleCategory.parentId ?? ROOT_PARENT_OPTION.value;
  const savedPosition = flatArticleCategoryList
    .filter((node) => node.parentId === articleCategory.parentId)
    .findIndex((node) => node.id === articleCategory.id);

  const { fieldValues, fieldErrors, setFieldValue, setFieldValues, validateAll, reset } =
    useForm(
      {
        title: articleCategory.title,
        slug: articleCategory.slug,
        content: articleCategory.content,
        mainImageUrl: articleCategory.mainImageUrl,
        ...generateAdditionalMediaFieldValues(articleCategory.additionalMedia),
        parentValue: savedParentValue,
        positionValue: String(savedPosition),
      },
      validateArticleCategoryFields,
    );
  const { parentValue, positionValue } = fieldValues;

  const calculateSiblingCount = (nextParentValue: string) =>
    flatArticleCategoryList.filter(
      (node) =>
        node.parentId === generateParentId(nextParentValue) && node.id !== articleCategory.id,
    ).length;

  const excludedIdSet = new Set([
    articleCategory.id,
    ...generateFlatTreeList(articleCategory.children).map((node) => node.id),
  ]);
  const parentOptionList = generateParentOptionList(flatArticleCategoryList, excludedIdSet);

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

  function handleImagePickerOpen(triggerId: string) {
    setPickerTriggerId(triggerId);
    setIsPickerOpen(true);
  }

  function handleMediaSelect(media: MediaPickerItem) {
    const imageIndex = generateAdditionalImageIndex(pickerTriggerId);

    if (pickerTriggerId === 'mainImageUrl' || pickerTriggerId === 'videoThumbnailUrl') {
      setFieldValue(pickerTriggerId, media.url);
    } else if (pickerTriggerId === CONTENT_TRIGGER_ID) {
      contentEditorRef.current?.selectImage(media);
    } else if (imageIndex !== null) {
      const imageUrls = fieldValues.additionalImageUrls;
      setFieldValue(
        'additionalImageUrls',
        imageIndex < imageUrls.length
          ? imageUrls.map((imageUrl, index) => (index === imageIndex ? media.url : imageUrl))
          : [...imageUrls, media.url],
      );
    }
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

  const canUpdateArticle = can(
    PERMISSION_ACTION.UPDATE,
    PERMISSION_RESOURCE_BY_ARTICLE_KIND[kind],
  );
  const isDisabled = !canUpdateArticle;

  return (
    <form
      id={ARTICLE_CATEGORY_DETAIL_FORM_ID}
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
    >
      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <ArticleCategoryInfoSection
        kind={kind}
        title={fieldValues.title}
        titleError={fieldErrors.title}
        slug={fieldValues.slug}
        slugError={fieldErrors.slug}
        mainImageUrl={fieldValues.mainImageUrl}
        parentValue={parentValue}
        parentOptionList={parentOptionList}
        positionValue={positionValue}
        positionOptionList={positionOptionList}
        updatedAt={articleCategory.updatedAt}
        disabled={isDisabled}
        onTitleChange={(title) => setFieldValue('title', title)}
        onSlugChange={(slug) => setFieldValue('slug', slug)}
        onParentChange={handleParentChange}
        onPositionChange={(value) => setFieldValue('positionValue', value)}
        mainImagePickerTrigger={
          canUpdateArticle ? { handle: pickerHandle, id: 'mainImageUrl' } : undefined
        }
        onMainImagePickerOpen={
          canUpdateArticle ? () => handleImagePickerOpen('mainImageUrl') : undefined
        }
        onMainImageChange={
          canUpdateArticle ? (imageUrl) => setFieldValue('mainImageUrl', imageUrl) : undefined
        }
      />

      <ArticleCategoryContentSection
        kind={kind}
        defaultContent={articleCategory.content}
        contentError={fieldErrors.content}
        disabled={isDisabled}
        editorRef={contentEditorRef}
        onContentChange={(content) => setFieldValue('content', content)}
        onImagePickerOpen={
          canUpdateArticle ? () => handleImagePickerOpen(CONTENT_TRIGGER_ID) : undefined
        }
      />

      <AdditionalImagesSection
        imageUrls={fieldValues.additionalImageUrls}
        position={fieldValues.additionalImagesPosition}
        generatePickerTrigger={
          canUpdateArticle
            ? (imageIndex) => ({
                handle: pickerHandle,
                id: generateAdditionalImageTriggerId(imageIndex),
              })
            : undefined
        }
        onImagePickerOpen={
          canUpdateArticle
            ? (imageIndex) =>
                handleImagePickerOpen(generateAdditionalImageTriggerId(imageIndex))
            : undefined
        }
        onImagesChange={
          canUpdateArticle
            ? (imageUrls) => setFieldValue('additionalImageUrls', imageUrls)
            : undefined
        }
        onPositionChange={
          canUpdateArticle
            ? (position) => setFieldValue('additionalImagesPosition', position)
            : undefined
        }
      />

      <VideoEditorSection
        videoUrl={fieldValues.videoUrl}
        videoUrlError={fieldErrors.videoUrl}
        thumbnailUrl={fieldValues.videoThumbnailUrl}
        position={fieldValues.videoPosition}
        onVideoUrlChange={
          canUpdateArticle ? (videoUrl) => setFieldValue('videoUrl', videoUrl) : undefined
        }
        thumbnailPickerTrigger={
          canUpdateArticle ? { handle: pickerHandle, id: 'videoThumbnailUrl' } : undefined
        }
        onThumbnailPickerOpen={
          canUpdateArticle ? () => handleImagePickerOpen('videoThumbnailUrl') : undefined
        }
        onThumbnailChange={
          canUpdateArticle
            ? (thumbnailUrl) => setFieldValue('videoThumbnailUrl', thumbnailUrl)
            : undefined
        }
        onPositionChange={
          canUpdateArticle ? (position) => setFieldValue('videoPosition', position) : undefined
        }
      />

      <SeoPreviewSection
        title={fieldValues.title}
        content={fieldValues.content}
        url={`${SITE_BASE_URL}${LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/categories/${fieldValues.slug}`}
      />

      <MediaPickerFormDialog
        handle={pickerHandle}
        triggerId={pickerTriggerId}
        open={isPickerOpen}
        onOpenChange={(isOpen, triggerId) => {
          setPickerTriggerId(triggerId);
          setIsPickerOpen(isOpen);
        }}
        onSelect={handleMediaSelect}
      />
    </form>
  );
}
