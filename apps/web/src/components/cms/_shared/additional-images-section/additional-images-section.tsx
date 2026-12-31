'use client';

import { ADDITIONAL_IMAGE_COUNT_MAX, type BlockPosition } from '@svntravel/contract';

import { ImageUpload } from '@/components/cms/_shared/image-upload/image-upload';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { BlockPositionOptions } from '@/constants/block-position-constants';

import styles from './additional-images-section.module.css';

interface AdditionalImagesSectionProps {
  imageUrls: string[];
  position: BlockPosition;
  disabled?: boolean;
  onImagesChange?: (imageUrls: string[]) => void;
  onPositionChange?: (position: BlockPosition) => void;
}

export function AdditionalImagesSection({
  imageUrls,
  position,
  disabled = false,
  onImagesChange,
  onPositionChange,
}: AdditionalImagesSectionProps) {
  function handleImageChange(imageIndex: number, nextImageUrl: string) {
    onImagesChange?.(
      imageUrls.map((imageUrl, index) => (index === imageIndex ? nextImageUrl : imageUrl)),
    );
  }

  function handleImageRemove(imageIndex: number) {
    onImagesChange?.(imageUrls.filter((_, index) => index !== imageIndex));
  }

  function handlePositionChange(value: string) {
    const nextPosition = BlockPositionOptions.find((option) => option.value === value);
    if (nextPosition) onPositionChange?.(nextPosition.value);
  }

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2 className={styles.sectionTitle}>Images</h2>

        <SingleSelect
          label="Position"
          value={position}
          onValueChange={handlePositionChange}
          options={BlockPositionOptions}
          disabled={disabled || !onPositionChange}
          classNames={{ wrapper: styles.positionField, label: styles.label }}
        />
      </header>

      <div className={styles.imageList}>
        {imageUrls.map((imageUrl, index) => (
          <ImageUpload
            key={index}
            size="xl"
            imageUrl={imageUrl}
            disabled={disabled}
            onSelect={
              onImagesChange ? (media) => handleImageChange(index, media.url) : undefined
            }
            onRemoveFile={onImagesChange ? () => handleImageRemove(index) : undefined}
          />
        ))}

        {onImagesChange && imageUrls.length < ADDITIONAL_IMAGE_COUNT_MAX && (
          <ImageUpload
            size="xl"
            imageUrl={null}
            disabled={disabled}
            onSelect={(media) => onImagesChange([...imageUrls, media.url])}
          />
        )}
      </div>
    </section>
  );
}
