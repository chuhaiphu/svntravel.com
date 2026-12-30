'use client';

import {
  replaceArticleCategoriesSchema,
  updateArticleSchema,
  type ArticleCategoryResponse,
  type ArticleKind,
  type ArticleResponse,
  type BlockPosition,
  type Province,
  type ReplaceArticleCategoriesRequest,
  type RichTextDocument,
  type UpdateArticleRequest,
  type UserResponse,
  type Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION } from '@svntravel/permission';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type SubmitEvent } from 'react';
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import {
  replaceArticleCategoriesActionPrivate,
  updateArticleActionPrivate,
} from '@/actions/article-actions';
import { AdditionalImagesSection } from '@/components/cms/_shared/additional-images-section/additional-images-section';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { ProvinceSection } from '@/components/cms/_shared/province-section/province-section';
import { SeoPreviewSection } from '@/components/cms/_shared/seo-preview-section/seo-preview-section';
import type { TextEditorHandle } from '@/components/cms/_shared/text-editor/text-editor';
import { VideoEditorSection } from '@/components/cms/_shared/video-editor-section/video-editor-section';
import { ArticleFormDialog } from '@/components/cms/articles/article-form-dialog/article-form-dialog';
import { DeleteArticleDialog } from '@/components/cms/articles/delete-article-dialog/delete-article-dialog';
import { Button } from '@/components/primitive/button/button';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import { SITE_BASE_URL } from '@/constants/app-constants';
import {
  CMS_ARTICLES_PATH_BY_ARTICLE_KIND,
  ArticleKindDisplay,
  LANDING_ARTICLES_PATH_BY_ARTICLE_KIND,
  PERMISSION_RESOURCE_BY_ARTICLE_KIND,
} from '@/constants/article-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateAdditionalMedia } from '@/utils/generator/generate-additional-media';
import { generateAdditionalMediaFieldName } from '@/utils/generator/generate-additional-media-field-name';
import { generateAdditionalMediaFieldValues } from '@/utils/generator/generate-additional-media-field-values';

import { ArticleContentSection } from './article-content-section/article-content-section';
import styles from './article-detail-page-content.module.css';
import { ArticleInfoSection } from './article-info-section/article-info-section';

const ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX = 'additionalImageUrls-';
const CONTENT_TRIGGER_ID = 'content';

const generateAdditionalImageIndex = (triggerId: string | null) =>
  triggerId?.startsWith(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX)
    ? Number(triggerId.slice(ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX.length))
    : null;

const generateAdditionalImageTriggerId = (imageIndex: number) =>
  `${ADDITIONAL_IMAGE_TRIGGER_ID_PREFIX}${imageIndex}`;

type ArticleFieldValues = {
  title: string;
  slug: string;
  visibility: Visibility;
  authorUserId: string | null;
  articleCategoryIdList: string[];
  content: RichTextDocument | null;
  provinces: Province[];
  mainImageUrl: string | null;
  additionalImageUrls: string[];
  additionalImagesPosition: BlockPosition;
  videoUrl: string;
  videoThumbnailUrl: string | null;
  videoPosition: BlockPosition;
};

type ArticleFieldName = keyof ArticleFieldValues;

interface ArticleSaveRequest {
  updateArticleRequest: UpdateArticleRequest;
  replaceArticleCategoriesRequest: ReplaceArticleCategoriesRequest;
}

const validateArticleFields: FormValidator<
  ArticleFieldValues,
  ArticleFieldName,
  ArticleSaveRequest
> = ({ articleCategoryIdList, ...values }) => {
  const {
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
    ...articleField
  } = values;
  const additionalMedia = generateAdditionalMedia({
    videoUrl,
    videoThumbnailUrl,
    videoPosition,
    additionalImageUrls,
    additionalImagesPosition,
  });
  const articleResult = updateArticleSchema.safeParse({
    ...articleField,
    additionalMedia,
    authorUserId: values.authorUserId ?? undefined,
  });
  const articleCategoriesResult = replaceArticleCategoriesSchema.safeParse({
    articleCategoryIdList,
  });
  if (articleResult.success && articleCategoriesResult.success) {
    return {
      success: true,
      data: {
        updateArticleRequest: articleResult.data,
        replaceArticleCategoriesRequest: articleCategoriesResult.data,
      },
    };
  }

  const issueList = [
    ...(articleResult.error?.issues ?? []),
    ...(articleCategoriesResult.error?.issues ?? []),
  ];
  const nextFieldErrors: FieldErrors<ArticleFieldName> = {};
  for (const issue of issueList) {
    const additionalMediaFieldName = generateAdditionalMediaFieldName(issue.path);
    const field = (additionalMediaFieldName ?? issue.path[0]) as ArticleFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface ArticleDetailPageContentProps {
  kind: ArticleKind;
  article: ArticleResponse;
  articleCategoryList: ArticleCategoryResponse[] | null;
  userList: UserResponse[] | null;
}

export function ArticleDetailPageContent({
  kind,
  article,
  articleCategoryList,
  userList,
}: ArticleDetailPageContentProps) {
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
      title: article.title,
      slug: article.slug,
      visibility: article.visibility,
      authorUserId: article.author?.id ?? null,
      articleCategoryIdList: article.categories.map((category) => category.id),
      content: article.content,
      provinces: article.provinces,
      mainImageUrl: article.mainImageUrl,
      ...generateAdditionalMediaFieldValues(article.additionalMedia),
    },
    validateArticleFields,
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
      const articleResponse = await updateArticleActionPrivate(
        article.id,
        values.updateArticleRequest,
      );
      if (!articleResponse.success) {
        startTransition(() => setFormError(articleResponse.error));
        return;
      }

      const articleCategoriesResponse = await replaceArticleCategoriesActionPrivate(
        article.id,
        values.replaceArticleCategoriesRequest,
      );
      if (!articleCategoriesResponse.success) {
        startTransition(() => setFormError(articleCategoriesResponse.error));
        return;
      }

      startTransition(() => reset());
      showToast({ variant: 'success', description: `${ArticleKindDisplay[kind]} saved.` });
    });
  }

  const permissionResource = PERMISSION_RESOURCE_BY_ARTICLE_KIND[kind];
  const canCreateArticle = can(PERMISSION_ACTION.CREATE, permissionResource);
  const canUpdateArticle = can(PERMISSION_ACTION.UPDATE, permissionResource);
  const canDeleteArticle = can(PERMISSION_ACTION.DELETE, permissionResource);
  const isDisabled = !canUpdateArticle || isPending;

  return (
    <form className={styles.article} onSubmit={handleSubmit} noValidate>
      {(canDeleteArticle || canUpdateArticle || canCreateArticle) && (
        <div className={styles.actions}>
          {canCreateArticle && (
            <ArticleFormDialog
              kind={kind}
              renderTrigger={() => (
                <Button tone="brand" variant="solid" leftSection={<LuPlus aria-hidden />}>
                  Add new
                </Button>
              )}
            />
          )}

          <div className={styles.group}>
            {canDeleteArticle && (
              <DeleteArticleDialog
                kind={kind}
                article={article}
                onDeleted={() =>
                  router.replace(CMS_ARTICLES_PATH_BY_ARTICLE_KIND[kind] as Route)
                }
                renderTrigger={() => (
                  <Button tone="danger" variant="solid" leftSection={<LuTrash2 aria-hidden />}>
                    Delete
                  </Button>
                )}
              />
            )}

            {canUpdateArticle && (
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

      <ArticleInfoSection
        kind={kind}
        articleCategoryList={articleCategoryList}
        userList={userList}
        title={fieldValues.title}
        titleError={fieldErrors.title}
        slug={fieldValues.slug}
        slugError={fieldErrors.slug}
        visibility={fieldValues.visibility}
        author={article.author}
        categories={article.categories}
        authorUserId={fieldValues.authorUserId}
        articleCategoryIdList={fieldValues.articleCategoryIdList}
        articleCategoryIdListError={fieldErrors.articleCategoryIdList}
        mainImageUrl={fieldValues.mainImageUrl}
        updatedAt={article.updatedAt}
        disabled={isDisabled}
        onTitleChange={(title) => setFieldValue('title', title)}
        onSlugChange={(slug) => setFieldValue('slug', slug)}
        onVisibilityChange={(visibility) => setFieldValue('visibility', visibility)}
        onAuthorUserIdChange={
          canUpdateArticle
            ? (authorUserId) => setFieldValue('authorUserId', authorUserId)
            : undefined
        }
        onArticleCategoryIdListChange={(articleCategoryIdList) =>
          setFieldValue('articleCategoryIdList', articleCategoryIdList)
        }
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

      <ArticleContentSection
        kind={kind}
        defaultContent={article.content}
        contentError={fieldErrors.content}
        disabled={isDisabled}
        editorRef={contentEditorRef}
        onContentChange={(content) => setFieldValue('content', content)}
        onImagePickerOpen={
          canUpdateArticle ? () => handleImagePickerOpen(CONTENT_TRIGGER_ID) : undefined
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
        disabled={isDisabled}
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
        disabled={isDisabled}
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
        url={`${SITE_BASE_URL}${LANDING_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/${fieldValues.slug}`}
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
