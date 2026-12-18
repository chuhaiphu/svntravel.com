'use client';

import { useImperativeHandle, useRef, type ChangeEvent, type Ref } from 'react';

import {
  UPLOAD_ALLOWED_MIME_TYPES,
  UPLOAD_MAX_FILE_SIZE_BYTES,
} from '@/constants/upload-constants';

import styles from './file-input.module.css';

export interface FileInputHandle {
  open: () => void;
}

interface FileInputProps {
  ref?: Ref<FileInputHandle>;
  onSelect: (file: File) => void;
  onError: (errorCode: string) => void;
  maxSizeBytes?: number;
  allowedMimeTypes?: string[];
  disabled?: boolean;
}

export function FileInput({
  ref,
  onSelect,
  onError,
  maxSizeBytes = UPLOAD_MAX_FILE_SIZE_BYTES,
  allowedMimeTypes = UPLOAD_ALLOWED_MIME_TYPES,
  disabled,
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({ open: () => inputRef.current?.click() }), []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Clear the value so re-picking the SAME file still fires onChange.
    event.target.value = '';
    if (!file) return;

    if (!allowedMimeTypes.includes(file.type)) return onError('FILE_TYPE_INVALID');
    if (file.size > maxSizeBytes) return onError('FILE_TOO_LARGE');
    onSelect(file);
  }

  return (
    <input
      ref={inputRef}
      type="file"
      accept={allowedMimeTypes.join(',')}
      className={styles.input}
      disabled={disabled}
      onChange={handleChange}
    />
  );
}
