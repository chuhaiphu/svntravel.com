'use client';

import {
  updateTourCategorySchema,
  type BlockPosition,
  type RichTextDocument,
  type TourCategoryResponse,
  type UpdateTourCategoryRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useRef, useState, type SubmitEvent } from 'react';

import { AdditionalImagesSection } from '@/components/cms/_shared/additional-images-section/additional-images-section';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { SeoPreviewSection } from '@/components/cms/_shared/seo-preview-section/seo-preview-section';
import type { TextEditorHandle } from '@/components/cms/_shared/text-editor/text-editor';
import { VideoEditorSection } from '@/components/cms/_shared/video-editor-section/video-editor-section';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import { SITE_BASE_URL } from '@/constants/app-constants';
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

import { TourCategoryContentSection } from './tour-category-content-section/tour-category-content-section';
import styles from './tour-category-detail-pane.module.css';
import { TourCategoryInfoSection } from './tour-category-info-section/tour-category-info-section';

export const TOUR_CATEGORY_DETAIL_FORM_ID = 'tour-category-detail-form';

const ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX = 'additionalImageUrls-';
const CONTENT_TRIGGER_ID = 'content';

const generateAdditionalImageIndex = (triggerId: string | null) =>
  triggerId?.startsWith(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX)
    ? Number(triggerId.slice(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX.length))
    : null;

const generateAdditionalImageTriggerId = (imageIndex: number) =>
  `${ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX}${imageIndex}`;

type TourCategoryFieldValues = {
  title: string;
  slug: string;
  homePosition: number | null;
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

type TourCategoryFieldName = keyof TourCategoryFieldValues;

const validateTourCategoryFields: FormValidator<
  TourCategoryFieldValues,
  TourCategoryFieldName,
  UpdateTourCategoryRequest
> = (values) => {
  const {
    title,
    slug,
    homePosition,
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
  const result = updateTourCategorySchema.safeParse({
    title,
    slug,
    homePosition,
    content,
    mainImageUrl,
    additionalMedia,
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<TourCategoryFieldName> = {};
  for (const issue of result.error.issues) {
    const additionalMediaFieldName = generateAdditionalMediaFieldName(issue.path);
    const field = (additionalMediaFieldName ?? issue.path[0]) as TourCategoryFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

const generateParentId = (parentValue: string) =>
  parentValue === ROOT_PARENT_OPTION.value ? null : parentValue;

interface TourCategoryDetailPaneProps {
  tourCategory: FlatTreeNode<TreeNode<TourCategoryResponse>>;
  flatTourCategoryList: FlatTreeNode<TreeNode<TourCategoryResponse>>[];
  formError: string | null;
  onSubmit: (input: UpdateTourCategoryRequest, onSuccess: () => void) => void;
}

export function TourCategoryDetailPane({
  tourCategory,
  flatTourCategoryList,
  formError,
  onSubmit,
}: TourCategoryDetailPaneProps) {
  const { can } = useCurrentActorContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const contentEditorRef = useRef<TextEditorHandle>(null);

  const savedParentValue = tourCategory.parentId ?? ROOT_PARENT_OPTION.value;
  const savedPosition = flatTourCategoryList
    .filter((node) => node.parentId === tourCategory.parentId)
    .findIndex((node) => node.id === tourCategory.id);

  const { fieldValues, fieldErrors, setFieldValue, setFieldValues, validateAll, reset } =
    useForm(
      {
        title: tourCategory.title,
        slug: tourCategory.slug,
        homePosition: tourCategory.homePosition,
        content: tourCategory.content,
        mainImageUrl: tourCategory.mainImageUrl,
        ...generateAdditionalMediaFieldValues(tourCategory.additionalMedia),
        parentValue: savedParentValue,
        positionValue: String(savedPosition),
      },
      validateTourCategoryFields,
    );
  const { parentValue, positionValue } = fieldValues;

  const calculateSiblingCount = (nextParentValue: string) =>
    flatTourCategoryList.filter(
      (node) =>
        node.parentId === generateParentId(nextParentValue) && node.id !== tourCategory.id,
    ).length;

  const excludedIdSet = new Set([
    tourCategory.id,
    ...generateFlatTreeList(tourCategory.children).map((node) => node.id),
  ]);
  const parentOptionList = generateParentOptionList(flatTourCategoryList, excludedIdSet);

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

  const canUpdateTour = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.TOUR);
  const isDisabled = !canUpdateTour;

  return (
    <form
      id={TOUR_CATEGORY_DETAIL_FORM_ID}
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
    >
      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <TourCategoryInfoSection
        title={fieldValues.title}
        titleError={fieldErrors.title}
        slug={fieldValues.slug}
        slugError={fieldErrors.slug}
        mainImageUrl={fieldValues.mainImageUrl}
        parentValue={parentValue}
        parentOptionList={parentOptionList}
        positionValue={positionValue}
        positionOptionList={positionOptionList}
        homePosition={fieldValues.homePosition}
        homePositionError={fieldErrors.homePosition}
        updatedAt={tourCategory.updatedAt}
        disabled={isDisabled}
        onTitleChange={(title) => setFieldValue('title', title)}
        onSlugChange={(slug) => setFieldValue('slug', slug)}
        onParentChange={handleParentChange}
        onPositionChange={(value) => setFieldValue('positionValue', value)}
        onHomePositionChange={(homePosition) => setFieldValue('homePosition', homePosition)}
        mainImagePickerTrigger={
          canUpdateTour ? { handle: pickerHandle, id: 'mainImageUrl' } : undefined
        }
        onMainImagePickerOpen={
          canUpdateTour ? () => handleImagePickerOpen('mainImageUrl') : undefined
        }
        onMainImageChange={
          canUpdateTour ? (imageUrl) => setFieldValue('mainImageUrl', imageUrl) : undefined
        }
      />

      <TourCategoryContentSection
        defaultContent={tourCategory.content}
        contentError={fieldErrors.content}
        disabled={isDisabled}
        editorRef={contentEditorRef}
        onContentChange={(content) => setFieldValue('content', content)}
        onImagePickerOpen={
          canUpdateTour ? () => handleImagePickerOpen(CONTENT_TRIGGER_ID) : undefined
        }
      />

      <AdditionalImagesSection
        imageUrls={fieldValues.additionalImageUrls}
        position={fieldValues.additionalImagesPosition}
        generatePickerTrigger={
          canUpdateTour
            ? (imageIndex) => ({
                handle: pickerHandle,
                id: generateAdditionalImageTriggerId(imageIndex),
              })
            : undefined
        }
        onImagePickerOpen={
          canUpdateTour
            ? (imageIndex) =>
                handleImagePickerOpen(generateAdditionalImageTriggerId(imageIndex))
            : undefined
        }
        onImagesChange={
          canUpdateTour
            ? (imageUrls) => setFieldValue('additionalImageUrls', imageUrls)
            : undefined
        }
        onPositionChange={
          canUpdateTour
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
          canUpdateTour ? (videoUrl) => setFieldValue('videoUrl', videoUrl) : undefined
        }
        thumbnailPickerTrigger={
          canUpdateTour ? { handle: pickerHandle, id: 'videoThumbnailUrl' } : undefined
        }
        onThumbnailPickerOpen={
          canUpdateTour ? () => handleImagePickerOpen('videoThumbnailUrl') : undefined
        }
        onThumbnailChange={
          canUpdateTour
            ? (thumbnailUrl) => setFieldValue('videoThumbnailUrl', thumbnailUrl)
            : undefined
        }
        onPositionChange={
          canUpdateTour ? (position) => setFieldValue('videoPosition', position) : undefined
        }
      />

      <SeoPreviewSection
        title={fieldValues.title}
        content={fieldValues.content}
        url={`${SITE_BASE_URL}/tours/categories/${fieldValues.slug}`}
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
