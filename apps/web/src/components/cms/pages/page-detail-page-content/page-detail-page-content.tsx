'use client';

import {
  updatePageSchema,
  type BlockPosition,
  type PageResponse,
  type PageType,
  type RichTextDocument,
  type UpdatePageRequest,
  type UserResponse,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type SubmitEvent } from 'react';
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import { updatePageActionPrivate } from '@/actions/page-actions';
import { AdditionalImagesSection } from '@/components/cms/_shared/additional-images-section/additional-images-section';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { SeoPreviewSection } from '@/components/cms/_shared/seo-preview-section/seo-preview-section';
import type { TextEditorHandle } from '@/components/cms/_shared/text-editor/text-editor';
import { VideoEditorSection } from '@/components/cms/_shared/video-editor-section/video-editor-section';
import { DeletePageDialog } from '@/components/cms/pages/delete-page-dialog/delete-page-dialog';
import { PageFormDialog } from '@/components/cms/pages/page-form-dialog/page-form-dialog';
import { Button } from '@/components/primitive/button/button';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import { SITE_BASE_URL } from '@/constants/app-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateAdditionalMedia } from '@/utils/generator/generate-additional-media';
import { generateAdditionalMediaFieldName } from '@/utils/generator/generate-additional-media-field-name';
import { generateAdditionalMediaFieldValues } from '@/utils/generator/generate-additional-media-field-values';

import { PageContentSection } from './page-content-section/page-content-section';
import styles from './page-detail-page-content.module.css';
import { PageInfoSection } from './page-info-section/page-info-section';

const ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX = 'additionalImageUrls-';
const CONTENT_TRIGGER_ID = 'content';

const generateAdditionalImageIndex = (triggerId: string | null) =>
  triggerId?.startsWith(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX)
    ? Number(triggerId.slice(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX.length))
    : null;

const generateAdditionalImageTriggerId = (imageIndex: number) =>
  `${ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX}${imageIndex}`;

type PageFieldValues = {
  title: string;
  slug: string;
  visibility: Visibility;
  type: PageType;
  authorUserId: string | null;
  content: RichTextDocument | null;
  mainImageUrl: string | null;
  additionalImageUrls: string[];
  additionalImagesPosition: BlockPosition;
  videoUrl: string;
  videoThumbnailUrl: string | null;
  videoPosition: BlockPosition;
};

type PageFieldName = keyof PageFieldValues;

const validatePageFields: FormValidator<PageFieldValues, PageFieldName, UpdatePageRequest> = (
  values,
) => {
  const {
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
    ...pageField
  } = values;
  const additionalMedia = generateAdditionalMedia({
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
  });
  const result = updatePageSchema.safeParse({
    ...pageField,
    additionalMedia,
    authorUserId: values.authorUserId ?? undefined,
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<PageFieldName> = {};
  for (const issue of result.error.issues) {
    const additionalMediaFieldName = generateAdditionalMediaFieldName(issue.path);
    const field = (additionalMediaFieldName ?? issue.path[0]) as PageFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface PageDetailPageContentProps {
  page: PageResponse;
  userList: UserResponse[] | null;
}

export function PageDetailPageContent({ page, userList }: PageDetailPageContentProps) {
  const router = useRouter();
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const contentEditorRef = useRef<TextEditorHandle>(null);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    {
      title: page.title,
      slug: page.slug,
      visibility: page.visibility,
      type: page.type,
      authorUserId: page.author?.id ?? null,
      content: page.content,
      mainImageUrl: page.mainImageUrl,
      ...generateAdditionalMediaFieldValues(page.additionalMedia),
    },
    validatePageFields,
  );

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
    setFormError(null);

    const values = validateAll();
    if (!values) return;

    startTransition(async () => {
      const response = await updatePageActionPrivate(page.id, values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      startTransition(() => reset());
      showToast({ variant: 'success', description: 'Page saved.' });
    });
  }

  const canCreatePage = can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.PAGE);
  const canUpdatePage = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.PAGE);
  const canDeletePage = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.PAGE);
  const isDisabled = !canUpdatePage || isPending;

  return (
    <form className={styles.page} onSubmit={handleSubmit} noValidate>
      {(canDeletePage || canUpdatePage || canCreatePage) && (
        <div className={styles.actions}>
          {canCreatePage && (
            <PageFormDialog
              renderTrigger={() => (
                <Button tone="brand" variant="solid" leftSection={<LuPlus aria-hidden />}>
                  Add new
                </Button>
              )}
            />
          )}

          <div className={styles.group}>
            {canDeletePage && (
              <DeletePageDialog
                page={page}
                onDeleted={() => router.replace('/pages' as Route)}
                renderTrigger={() => (
                  <Button tone="danger" variant="solid" leftSection={<LuTrash2 aria-hidden />}>
                    Delete
                  </Button>
                )}
              />
            )}

            {canUpdatePage && (
              <Button
                type="submit"
                isLoading={isPending}
                tone="brand"
                variant="solid"
                leftSection={<LuSave aria-hidden />}
              >
                {isPending ? 'Saving…' : 'Save'}
              </Button>
            )}
          </div>
        </div>
      )}

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <PageInfoSection
        userList={userList}
        title={fieldValues.title}
        titleError={fieldErrors.title}
        slug={fieldValues.slug}
        slugError={fieldErrors.slug}
        visibility={fieldValues.visibility}
        type={fieldValues.type}
        author={page.author}
        authorUserId={fieldValues.authorUserId}
        mainImageUrl={fieldValues.mainImageUrl}
        updatedAt={page.updatedAt}
        disabled={isDisabled}
        onTitleChange={(title) => setFieldValue('title', title)}
        onSlugChange={(slug) => setFieldValue('slug', slug)}
        onVisibilityChange={(visibility) => setFieldValue('visibility', visibility)}
        onTypeChange={(type) => setFieldValue('type', type)}
        onAuthorUserIdChange={
          canUpdatePage
            ? (authorUserId) => setFieldValue('authorUserId', authorUserId)
            : undefined
        }
        mainImagePickerTrigger={
          canUpdatePage ? { handle: pickerHandle, id: 'mainImageUrl' } : undefined
        }
        onMainImagePickerOpen={
          canUpdatePage ? () => handleImagePickerOpen('mainImageUrl') : undefined
        }
        onMainImageChange={
          canUpdatePage ? (imageUrl) => setFieldValue('mainImageUrl', imageUrl) : undefined
        }
      />

      <PageContentSection
        defaultContent={page.content}
        contentError={fieldErrors.content}
        disabled={isDisabled}
        editorRef={contentEditorRef}
        onContentChange={(content) => setFieldValue('content', content)}
        onImagePickerOpen={
          canUpdatePage ? () => handleImagePickerOpen(CONTENT_TRIGGER_ID) : undefined
        }
      />

      <AdditionalImagesSection
        imageUrls={fieldValues.additionalImageUrls}
        position={fieldValues.additionalImagesPosition}
        disabled={isDisabled}
        generatePickerTrigger={
          canUpdatePage
            ? (imageIndex) => ({
                handle: pickerHandle,
                id: generateAdditionalImageTriggerId(imageIndex),
              })
            : undefined
        }
        onImagePickerOpen={
          canUpdatePage
            ? (imageIndex) =>
                handleImagePickerOpen(generateAdditionalImageTriggerId(imageIndex))
            : undefined
        }
        onImagesChange={
          canUpdatePage
            ? (imageUrls) => setFieldValue('additionalImageUrls', imageUrls)
            : undefined
        }
        onPositionChange={
          canUpdatePage
            ? (position) => setFieldValue('additionalImagesPosition', position)
            : undefined
        }
      />

      <VideoEditorSection
        videoUrl={fieldValues.videoUrl}
        videoUrlError={fieldErrors.videoUrl}
        thumbnailUrl={fieldValues.videoThumbnailUrl}
        position={fieldValues.videoPosition}
        disabled={isDisabled}
        onVideoUrlChange={
          canUpdatePage ? (videoUrl) => setFieldValue('videoUrl', videoUrl) : undefined
        }
        thumbnailPickerTrigger={
          canUpdatePage ? { handle: pickerHandle, id: 'videoThumbnailUrl' } : undefined
        }
        onThumbnailPickerOpen={
          canUpdatePage ? () => handleImagePickerOpen('videoThumbnailUrl') : undefined
        }
        onThumbnailChange={
          canUpdatePage
            ? (thumbnailUrl) => setFieldValue('videoThumbnailUrl', thumbnailUrl)
            : undefined
        }
        onPositionChange={
          canUpdatePage ? (position) => setFieldValue('videoPosition', position) : undefined
        }
      />

      <SeoPreviewSection
        title={fieldValues.title}
        content={fieldValues.content}
        url={`${SITE_BASE_URL}/${fieldValues.slug}`}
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
