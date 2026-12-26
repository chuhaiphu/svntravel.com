'use client';

import type { MediaResponse } from '@svntravel/contract';
import Image from 'next/image';
import { useEffect, useRef, useState, type TransitionStartFunction } from 'react';
import { LuCheck, LuCopy, LuFileX, LuX } from 'react-icons/lu';

import { uploadMediaActionPrivate } from '@/actions/media-actions';
import { CopyButton } from '@/components/primitive/copy-button/copy-button';
import { Dropzone, type RejectedFile } from '@/components/primitive/dropzone/dropzone';
import { Loader } from '@/components/primitive/loader/loader';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { UPLOAD_ACCEPT, UPLOAD_MAX_FILE_SIZE_BYTES } from '@/constants/upload-constants';
import { useToastContext } from '@/providers/toast-provider';
import { formatErrorMessage } from '@/utils/formatter/format-error-message';
import { formatFileSize } from '@/utils/formatter/format-file-size';

import styles from './media-upload.module.css';

interface UploadFileItem {
  id: string;
  file: File;
  previewUrl: string | null;
  status: 'uploading' | 'uploaded' | 'failed';
  url?: string;
  errorMessage?: string;
}

interface MediaUploadProps {
  isUploading: boolean;
  startUploadTransition: TransitionStartFunction;
  onUploadSuccess?: (uploadedMediaList: MediaResponse[]) => void;
}

export function MediaUpload({
  isUploading,
  startUploadTransition,
  onUploadSuccess,
}: MediaUploadProps) {
  const { showToast } = useToastContext();
  const [uploadFileList, setUploadFileList] = useState<UploadFileItem[]>([]);
  const previewUrlListRef = useRef<string[]>([]);

  useEffect(() => {
    const previewUrlList = previewUrlListRef.current;

    return () => previewUrlList.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
  }, []);

  function updateUploadFile(id: string, nextFields: Partial<UploadFileItem>) {
    setUploadFileList((prev) =>
      prev.map((uploadFile) =>
        uploadFile.id === id ? { ...uploadFile, ...nextFields } : uploadFile,
      ),
    );
  }

  function handleDrop(fileList: File[], rejectedFileList: RejectedFile[]) {
    const acceptedUploadFileList = fileList.map((file): UploadFileItem => {
      const previewUrl = URL.createObjectURL(file);
      previewUrlListRef.current.push(previewUrl);

      return { id: crypto.randomUUID(), file, previewUrl, status: 'uploading' };
    });
    const rejectedUploadFileList = rejectedFileList.map(
      ({ file, errorCode }): UploadFileItem => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: null,
        status: 'failed',
        errorMessage: formatErrorMessage(errorCode),
      }),
    );

    setUploadFileList((prev) => [
      ...acceptedUploadFileList,
      ...rejectedUploadFileList,
      ...prev,
    ]);

    if (acceptedUploadFileList.length === 0) return;

    startUploadTransition(async () => {
      const uploadedMediaList: MediaResponse[] = [];

      for (const uploadFile of acceptedUploadFileList) {
        const formData = new FormData();
        formData.append('file', uploadFile.file);

        const response = await uploadMediaActionPrivate(formData);

        // Both updates stay outside a transition,
        // so the row of each file changes as soon as that file is done.
        if (!response.success) {
          updateUploadFile(uploadFile.id, { status: 'failed', errorMessage: response.error });
          continue;
        }

        uploadedMediaList.push(response.data);
        updateUploadFile(uploadFile.id, { status: 'uploaded', url: response.data.url });
      }

      const hasFailure =
        rejectedUploadFileList.length > 0 ||
        uploadedMediaList.length < acceptedUploadFileList.length;
      if (!hasFailure) startUploadTransition(() => onUploadSuccess?.(uploadedMediaList));
    });
  }

  function handleCopyResult(isCopied: boolean) {
    showToast(
      isCopied
        ? { variant: 'success', description: 'Link copied.' }
        : { variant: 'error', description: 'Could not copy. Select the text and copy it.' },
    );
  }

  return (
    <div className={styles.upload}>
      <Dropzone
        onDrop={handleDrop}
        accept={UPLOAD_ACCEPT}
        maxSizeBytes={UPLOAD_MAX_FILE_SIZE_BYTES}
        multiple
        disabled={isUploading}
        hint="JPG, PNG, GIF or WebP, up to 5 MB"
      />

      {uploadFileList.length > 0 && (
        <ul className={styles.fileList} aria-label="Uploaded files">
          {uploadFileList.map((uploadFile) => (
            <li key={uploadFile.id} className={styles.card}>
              <div className={styles.preview}>
                {uploadFile.previewUrl ? (
                  <Image
                    src={uploadFile.previewUrl}
                    alt=""
                    fill
                    placeholder={IMAGE_SKELETON_PLACEHOLDER}
                    className={styles.image}
                  />
                ) : (
                  <LuFileX aria-hidden className={styles.previewIcon} />
                )}
              </div>

              <span className={styles.name}>{uploadFile.file.name}</span>
              <span>{formatFileSize(uploadFile.file.size)}</span>

              {uploadFile.status === 'uploading' && (
                <span className={styles.status}>
                  <Loader />
                  Uploading…
                </span>
              )}

              {uploadFile.status === 'uploaded' && uploadFile.url && (
                <span className={styles.status}>
                  <LuCheck aria-hidden className={styles.successIcon} />
                  Uploaded
                  <Tooltip content="Copy link">
                    <CopyButton
                      content={uploadFile.url}
                      onCopyResult={handleCopyResult}
                      tone="brand"
                      variant="ghost"
                      classNames={{ button: styles.copy }}
                      aria-label={`Copy link to ${uploadFile.file.name}`}
                      leftSection={<LuCopy aria-hidden />}
                    />
                  </Tooltip>
                </span>
              )}

              {uploadFile.status === 'failed' && (
                <span className={styles.error}>
                  <LuX aria-hidden className={styles.errorIcon} />
                  {uploadFile.errorMessage}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
