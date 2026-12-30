'use client';

import type { BlockPosition } from '@svntravel/contract';

import {
  ImageUpload,
  type ImageUploadPickerTrigger,
} from '@/components/cms/_shared/image-upload/image-upload';
import { Hint } from '@/components/primitive/hint/hint';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { BlockPositionOptions } from '@/constants/block-position-constants';

import styles from './video-editor-section.module.css';

interface VideoEditorSectionProps {
  videoUrl: string;
  videoUrlError?: string;
  thumbnailUrl: string | null;
  position: BlockPosition;
  disabled?: boolean;
  onVideoUrlChange?: (videoUrl: string) => void;
  thumbnailPickerTrigger?: ImageUploadPickerTrigger;
  onThumbnailPickerOpen?: () => void;
  onThumbnailChange?: (thumbnailUrl: string | null) => void;
  onPositionChange?: (position: BlockPosition) => void;
}

export function VideoEditorSection({
  videoUrl,
  videoUrlError,
  thumbnailUrl,
  position,
  disabled = false,
  onVideoUrlChange,
  thumbnailPickerTrigger,
  onThumbnailPickerOpen,
  onThumbnailChange,
  onPositionChange,
}: VideoEditorSectionProps) {
  function handlePositionChange(value: string) {
    const nextPosition = BlockPositionOptions.find((option) => option.value === value);
    if (nextPosition) onPositionChange?.(nextPosition.value);
  }

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2 className={styles.sectionTitle}>Video</h2>

        <SingleSelect
          label="Position"
          value={position}
          onValueChange={handlePositionChange}
          options={BlockPositionOptions}
          disabled={disabled || !onPositionChange}
          classNames={{ wrapper: styles.positionField, label: styles.label }}
        />
      </header>

      <TextInput
        label="Video link"
        type="url"
        name="videoUrl"
        value={videoUrl}
        onChange={(event) => onVideoUrlChange?.(event.target.value)}
        error={videoUrlError}
        disabled={disabled || !onVideoUrlChange}
        classNames={{
          wrapper: styles.field,
          label: styles.label,
          input: styles.input,
          error: styles.error,
        }}
      />

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <span className={styles.label}>Thumbnail</span>
          <Hint ariaLabel="Explain the Thumbnail field">
            Leave empty to use the YouTube thumbnail.
          </Hint>
        </div>

        <div className={styles.imageField}>
          <ImageUpload
            size="xl"
            imageUrl={thumbnailUrl}
            disabled={disabled}
            pickerTrigger={thumbnailPickerTrigger}
            onImagePickerOpen={onThumbnailPickerOpen}
            onRemoveFile={onThumbnailChange ? () => onThumbnailChange(null) : undefined}
          />
        </div>
      </div>
    </section>
  );
}
