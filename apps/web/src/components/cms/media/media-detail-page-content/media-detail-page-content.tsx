'use client';

import {
  trimToNull,
  updateMediaSchema,
  type MediaResponse,
  type UpdateMediaRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import Image from 'next/image';
import { useState, useTransition, type SubmitEvent } from 'react';
import { LuCopy, LuSave, LuTrash2 } from 'react-icons/lu';

import { updateMediaActionPrivate } from '@/actions/media-actions';
import { Button } from '@/components/primitive/button/button';
import { CopyButton } from '@/components/primitive/copy-button/copy-button';
import {
  DescriptionList,
  type DescriptionListItem,
} from '@/components/primitive/description-list/description-list';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { formatDate } from '@/utils/formatter/format-date';
import { formatFileSize } from '@/utils/formatter/format-file-size';

import { DeleteMediaDialog } from './delete-media-dialog/delete-media-dialog';
import styles from './media-detail-page-content.module.css';

type MediaFieldName = 'title' | 'description';

type MediaFieldValues = Record<MediaFieldName, string>;

const validateMediaFields: FormValidator<
  MediaFieldValues,
  MediaFieldName,
  UpdateMediaRequest
> = (values) => {
  const result = updateMediaSchema.safeParse({
    title: trimToNull(values.title),
    description: trimToNull(values.description),
  });
  if (result.success) return { success: true, data: result.data };

  const nextFieldErrors: FieldErrors<MediaFieldName> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as MediaFieldName;
    if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors: nextFieldErrors };
};

interface MediaDetailPageContentProps {
  media: MediaResponse;
}

export function MediaDetailPageContent({ media }: MediaDetailPageContentProps) {
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const { fieldValues, fieldErrors, setFieldValue, validateAll, reset } = useForm(
    { title: media.title ?? '', description: media.description ?? '' },
    validateMediaFields,
  );
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values = validateAll();
    if (!values) return;

    startTransition(async () => {
      const response = await updateMediaActionPrivate(media.id, values);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      startTransition(() => reset());
      showToast({ variant: 'success', description: 'Image saved.' });
    });
  }

  function handleCopyResult(isCopied: boolean) {
    showToast(
      isCopied
        ? { variant: 'success', description: 'URL copied.' }
        : { variant: 'error', description: 'Could not copy. Select the text and copy it.' },
    );
  }

  const canUpdateMedia = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.MEDIA);
  const canDeleteMedia = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.MEDIA);
  const isDisabled = !canUpdateMedia || isPending;
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  const blank = <span className={styles.blank}>—</span>;
  const fileItemList: DescriptionListItem[] = [
    { term: 'Uploaded', description: formatDate(media.createdAt) },
    {
      term: 'Uploaded by',
      description: media.uploadedBy?.fullName ?? media.uploadedBy?.email ?? blank,
    },
    { term: 'Updated', description: formatDate(media.updatedAt) },
    { term: 'File name', description: media.name },
    { term: 'Type', description: media.mimeType },
    { term: 'Size', description: media.size === null ? blank : formatFileSize(media.size) },
  ];

  return (
    <form className={styles.page} onSubmit={handleSubmit} noValidate>
      {(canDeleteMedia || canUpdateMedia) && (
        <div className={styles.actions}>
          {canDeleteMedia && (
            <>
              <Button
                tone="danger"
                variant="solid"
                leftSection={<LuTrash2 aria-hidden />}
                onClick={() => setIsDeleteOpen(true)}
              >
                Delete
              </Button>
              <DeleteMediaDialog
                media={media}
                open={isDeleteOpen}
                onOpenChange={setIsDeleteOpen}
              />
            </>
          )}

          {canUpdateMedia && (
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
      )}

      <div className={styles.sections}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Preview</h2>

          <div className={styles.preview}>
            <Image
              src={media.url}
              alt={media.title ?? media.name}
              fill
              sizes="(max-width: 62rem) 100vw, 67vw"
              placeholder={IMAGE_SKELETON_PLACEHOLDER}
              className={styles.image}
            />
          </div>
        </section>

        <div className={styles.section}>
          {formError && (
            <p className={styles.formError} role="alert">
              {formError}
            </p>
          )}

          <DescriptionList
            itemList={fileItemList}
            classNames={{
              root: styles.fileFieldList,
              item: styles.fileField,
              term: styles.fileLabel,
              description: styles.fileValue,
            }}
          />

          <TextInput
            label="Title"
            name="title"
            value={fieldValues.title}
            onChange={(event) => setFieldValue('title', event.target.value)}
            error={fieldErrors.title}
            disabled={isDisabled}
            classNames={fieldClassNames}
          />

          <Textarea
            label="Description"
            name="description"
            rows={4}
            value={fieldValues.description}
            onChange={(event) => setFieldValue('description', event.target.value)}
            error={fieldErrors.description}
            disabled={isDisabled}
            classNames={{ ...fieldClassNames, input: styles.textarea }}
          />

          <TextInput
            label="File URL"
            value={media.url}
            readOnly
            classNames={{ ...fieldClassNames, field: styles.urlField }}
            adornment={
              <Tooltip content="Copy URL">
                <CopyButton
                  content={media.url}
                  onCopyResult={handleCopyResult}
                  tone="brand"
                  variant="ghost"
                  classNames={{ button: styles.copy }}
                  aria-label="Copy URL"
                  leftSection={<LuCopy aria-hidden />}
                />
              </Tooltip>
            }
          />
        </div>
      </div>
    </form>
  );
}
