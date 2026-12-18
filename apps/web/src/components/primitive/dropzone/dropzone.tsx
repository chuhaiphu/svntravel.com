'use client';

import { useId, type ReactNode } from 'react';
import { useDropzone, type Accept, type FileRejection } from 'react-dropzone';
import { LuUpload } from 'react-icons/lu';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './dropzone.module.css';

const REJECTION_ERROR_CODE_MAP: Record<string, string> = {
  'file-invalid-type': 'FILE_TYPE_INVALID',
  'file-too-large': 'FILE_TOO_LARGE',
  'too-many-files': 'FILE_TOO_MANY',
};

export interface RejectedFile {
  file: File;
  errorCode: string;
}

interface DropzoneProps {
  id?: string;
  onDrop: (fileList: File[], rejectedFileList: RejectedFile[]) => void;
  accept: Accept;
  maxSizeBytes: number;
  multiple?: boolean;
  disabled?: boolean;
  hint?: ReactNode;
}

export function Dropzone({
  id,
  onDrop,
  accept,
  maxSizeBytes,
  multiple = false,
  disabled = false,
  hint,
}: DropzoneProps) {
  const promptId = useId();
  const hintId = useId();

  function handleDrop(fileList: File[], fileRejectionList: FileRejection[]) {
    onDrop(
      fileList,
      fileRejectionList.map(({ file, errors }) => ({
        file,
        errorCode: REJECTION_ERROR_CODE_MAP[errors[0].code] ?? errors[0].code,
      })),
    );
  }

  const { getRootProps, getInputProps, isDragAccept, isDragReject } = useDropzone({
    accept,
    maxSize: maxSizeBytes,
    multiple,
    disabled,
    onDrop: handleDrop,
  });

  return (
    <div
      {...getRootProps({
        id,
        role: 'button',
        'aria-labelledby': promptId,
        'aria-describedby': hint ? hintId : undefined,
        'aria-disabled': disabled || undefined,
        className: generateClassNames(
          styles.dropzone,
          isDragAccept ? styles.accept : undefined,
          isDragReject ? styles.reject : undefined,
          disabled ? styles.disabled : undefined,
        ),
      })}
    >
      <input {...getInputProps()} />

      <span className={styles.iconCircle} aria-hidden>
        <LuUpload className={styles.icon} />
      </span>

      <span id={promptId} className={styles.prompt}>
        {multiple ? 'Choose files or drop them here' : 'Choose a file or drop it here'}
      </span>

      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
