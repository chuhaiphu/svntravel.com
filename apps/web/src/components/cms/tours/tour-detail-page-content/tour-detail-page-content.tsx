'use client';

import {
  replaceTourCategoriesSchema,
  updateTourSchema,
  type BlockPosition,
  type Province,
  type ReplaceTourCategoriesRequest,
  type RichTextDocument,
  type TourCategoryResponse,
  type TourResponse,
  type UpdateTourRequest,
  type UserResponse,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type SubmitEvent } from 'react';
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import {
  replaceTourCategoriesActionPrivate,
  updateTourActionPrivate,
} from '@/actions/tour-actions';
import { AdditionalImagesSection } from '@/components/cms/_shared/additional-images-section/additional-images-section';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { ProvinceSection } from '@/components/cms/_shared/province-section/province-section';
import { SeoPreviewSection } from '@/components/cms/_shared/seo-preview-section/seo-preview-section';
import type { TextEditorHandle } from '@/components/cms/_shared/text-editor/text-editor';
import { VideoEditorSection } from '@/components/cms/_shared/video-editor-section/video-editor-section';
import { DeleteTourDialog } from '@/components/cms/tours/delete-tour-dialog/delete-tour-dialog';
import { TourFormDialog } from '@/components/cms/tours/tour-form-dialog/tour-form-dialog';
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

import { TourContentSection } from './tour-content-section/tour-content-section';
import styles from './tour-detail-page-content.module.css';
import { TourDetailsSection } from './tour-details-section/tour-details-section';
import { TourInfoSection } from './tour-info-section/tour-info-section';

const ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX = 'additionalImageUrls-';
const CONTENT_TRIGGER_ID = 'content';

const generateAdditionalImageIndex = (triggerId: string | null) =>
  triggerId?.startsWith(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX)
    ? Number(triggerId.slice(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX.length))
    : null;

const generateAdditionalImageTriggerId = (imageIndex: number) =>
  `${ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX}${imageIndex}`;

type TourFieldValues = {
  title: string;
  slug: string;
  visibility: Visibility;
  authorUserId: string | null;
  tourCategoryIdList: string[];
  durationDays: number | null;
  homePosition: number | null;
  adultPrice: number | null;
  discountPrice: number | null;
  childPrice: number | null;
  content: RichTextDocument | null;
  provinces: Province[];
  mainImageUrl: string | null;
  additionalImageUrls: string[];
  additionalImagesPosition: BlockPosition;
  videoUrl: string;
  videoThumbnailUrl: string | null;
  videoPosition: BlockPosition;
};

type TourFieldName = keyof TourFieldValues;

interface TourSaveRequest {
  updateTourRequest: UpdateTourRequest;
  replaceTourCategoriesRequest: ReplaceTourCategoriesRequest;
}

const validateTourFields: FormValidator<TourFieldValues, TourFieldName, TourSaveRequest> = ({
  tourCategoryIdList,
  ...values
}) => {
  const {
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
    ...tourField
  } = values;
  const additionalMedia = generateAdditionalMedia({
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
  });
  const tourResult = updateTourSchema.safeParse({
    ...tourField,
    additionalMedia,
    authorUserId: values.authorUserId ?? undefined,
  });
  const tourCategoriesResult = replaceTourCategoriesSchema.safeParse({ tourCategoryIdList });
  if (tourResult.success && tourCategoriesResult.success) {
    return {
      success: true,
      data: {
        updateTourRequest: tourResult.data,
        replaceTourCategoriesRequest: tourCategoriesResult.data,
      },
    };
  }

  const issueList = [
    ...(tourResult.error?.issues ?? []),
    ...(tourCategoriesResult.error?.issues ?? []),
  ];
  const nextFieldErrors: FieldErrors<TourFieldName> = {};
  for (const issue of issueList) {
    const additionalMediaFieldName = generateAdditionalMediaFieldName(issue.path);
    const field = (additionalMediaFieldName ?? issue.path[0]) as TourFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface TourDetailPageContentProps {
  tour: TourResponse;
  tourCategoryList: TourCategoryResponse[] | null;
  userList: UserResponse[] | null;
}

export function TourDetailPageContent({
  tour,
  tourCategoryList,
  userList,
}: TourDetailPageContentProps) {
  const router = useRouter();
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const contentEditorRef = useRef<TextEditorHandle>(null);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    {
      title: tour.title,
      slug: tour.slug,
      visibility: tour.visibility,
      authorUserId: tour.author?.id ?? null,
      tourCategoryIdList: tour.categories.map((category) => category.id),
      durationDays: tour.durationDays,
      homePosition: tour.homePosition,
      adultPrice: tour.adultPrice,
      discountPrice: tour.discountPrice,
      childPrice: tour.childPrice,
      content: tour.content,
      provinces: tour.provinces,
      mainImageUrl: tour.mainImageUrl,
      ...generateAdditionalMediaFieldValues(tour.additionalMedia),
    },
    validateTourFields,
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
      const tourResponse = await updateTourActionPrivate(tour.id, values.updateTourRequest);
      if (!tourResponse.success) {
        startTransition(() => setFormError(tourResponse.error));
        return;
      }

      const tourCategoriesResponse = await replaceTourCategoriesActionPrivate(
        tour.id,
        values.replaceTourCategoriesRequest,
      );
      if (!tourCategoriesResponse.success) {
        startTransition(() => setFormError(tourCategoriesResponse.error));
        return;
      }

      showToast({ variant: 'success', description: 'Tour saved.' });
    });
  }

  const canCreateTour = can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.TOUR);
  const canUpdateTour = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.TOUR);
  const canDeleteTour = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.TOUR);
  const isDisabled = !canUpdateTour;

  return (
    <form className={styles.tour} onSubmit={handleSubmit} noValidate>
      {(canDeleteTour || canUpdateTour || canCreateTour) && (
        <div className={styles.actions}>
          {canCreateTour && (
            <TourFormDialog
              renderTrigger={() => (
                <Button tone="brand" variant="solid" leftSection={<LuPlus aria-hidden />}>
                  Add new
                </Button>
              )}
            />
          )}

          <div className={styles.group}>
            {canDeleteTour && (
              <DeleteTourDialog
                tour={tour}
                onDeleted={() => router.replace('/tours' as Route)}
                renderTrigger={() => (
                  <Button tone="danger" variant="solid" leftSection={<LuTrash2 aria-hidden />}>
                    Delete
                  </Button>
                )}
              />
            )}

            {canUpdateTour && (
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

      <TourInfoSection
        tourCategoryList={tourCategoryList}
        userList={userList}
        title={fieldValues.title}
        titleError={fieldErrors.title}
        slug={fieldValues.slug}
        slugError={fieldErrors.slug}
        visibility={fieldValues.visibility}
        author={tour.author}
        categories={tour.categories}
        authorUserId={fieldValues.authorUserId}
        tourCategoryIdList={fieldValues.tourCategoryIdList}
        tourCategoryIdListError={fieldErrors.tourCategoryIdList}
        mainImageUrl={fieldValues.mainImageUrl}
        updatedAt={tour.updatedAt}
        disabled={isDisabled}
        onTitleChange={(title) => setFieldValue('title', title)}
        onSlugChange={(slug) => setFieldValue('slug', slug)}
        onVisibilityChange={(visibility) => setFieldValue('visibility', visibility)}
        onAuthorUserIdChange={
          canUpdateTour
            ? (authorUserId) => setFieldValue('authorUserId', authorUserId)
            : undefined
        }
        onTourCategoryIdListChange={(tourCategoryIdList) =>
          setFieldValue('tourCategoryIdList', tourCategoryIdList)
        }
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

      <TourDetailsSection
        durationDays={fieldValues.durationDays}
        durationDaysError={fieldErrors.durationDays}
        homePosition={fieldValues.homePosition}
        homePositionError={fieldErrors.homePosition}
        adultPrice={fieldValues.adultPrice}
        adultPriceError={fieldErrors.adultPrice}
        discountPrice={fieldValues.discountPrice}
        discountPriceError={fieldErrors.discountPrice}
        childPrice={fieldValues.childPrice}
        childPriceError={fieldErrors.childPrice}
        disabled={isDisabled}
        onDurationDaysChange={(durationDays) => setFieldValue('durationDays', durationDays)}
        onHomePositionChange={(homePosition) => setFieldValue('homePosition', homePosition)}
        onAdultPriceChange={(adultPrice) => setFieldValue('adultPrice', adultPrice)}
        onDiscountPriceChange={(discountPrice) => setFieldValue('discountPrice', discountPrice)}
        onChildPriceChange={(childPrice) => setFieldValue('childPrice', childPrice)}
      />

      <TourContentSection
        defaultContent={tour.content}
        contentError={fieldErrors.content}
        disabled={isDisabled}
        editorRef={contentEditorRef}
        onContentChange={(content) => setFieldValue('content', content)}
        onImagePickerOpen={
          canUpdateTour ? () => handleImagePickerOpen(CONTENT_TRIGGER_ID) : undefined
        }
      />

      <ProvinceSection
        provinces={fieldValues.provinces}
        provincesError={fieldErrors.provinces}
        disabled={isDisabled}
        onProvincesChange={(provinces) => setFieldValue('provinces', provinces)}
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
        url={`${SITE_BASE_URL}/tours/${fieldValues.slug}`}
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
