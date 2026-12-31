'use client';

import { Avatar as BaseUiAvatar } from '@base-ui/react/avatar';
import { Menu } from '@base-ui/react/menu';
import { useState } from 'react';
import { LuCamera } from 'react-icons/lu';

import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { Avatar } from '@/components/primitive/avatar/avatar';
import ImageUploadIcon from '@/components/primitive/icon/image-upload-icon.svg';
import { VinaupLogoIcon } from '@/components/primitive/icon/vinaup-logo-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { Skeleton } from '@/components/primitive/skeleton/skeleton';
import { IMAGE_FALLBACK_DELAY_MS } from '@/constants/image-constants';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './image-upload.module.css';

export type ImageUploadSize = 'avatar' | 'md' | 'lg' | 'xl' | '2xl';

const SIZE_CLASS: Record<ImageUploadSize, string> = {
  avatar: styles.avatar,
  md: styles.md,
  lg: styles.lg,
  xl: styles.xl,
  '2xl': styles.xxl,
};

interface ImageUploadProps {
  imageUrl: string | null;
  size: ImageUploadSize;
  name?: string;
  isLoading?: boolean;
  disabled?: boolean;
  onSelect?: (media: MediaPickerItem) => void;
  onRemoveFile?: () => void;
}

export function ImageUpload({
  imageUrl,
  size,
  name = '',
  isLoading = false,
  disabled = false,
  onSelect,
  onRemoveFile,
}: ImageUploadProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const isAvatar = size === 'avatar';
  const subject = isAvatar ? 'avatar' : 'image';

  return (
    <div className={generateClassNames(styles.wrapper, SIZE_CLASS[size])}>
      <LoadingRegion
        isLoading={isLoading}
        loader={<Loader size="sm" mark={<VinaupLogoIcon />} />}
        classNames={{ root: styles.region }}
      >
        {isAvatar ? (
          <Avatar src={imageUrl} name={name} size="lg" />
        ) : (
          <BaseUiAvatar.Root className={styles.frame}>
            {imageUrl && (
              <BaseUiAvatar.Image className={styles.image} src={imageUrl} alt="Current image" />
            )}
            <BaseUiAvatar.Fallback
              delay={imageUrl ? IMAGE_FALLBACK_DELAY_MS : 0}
              render={(props, state) =>
                state.imageLoadingStatus === 'loading' ? (
                  <span {...props} className={styles.loading}>
                    <Skeleton classNames={{ skeleton: styles.skeleton }} />
                  </span>
                ) : (
                  <span {...props} className={styles.fallback}>
                    <ImageUploadIcon aria-hidden className={styles.fallbackIcon} />
                  </span>
                )
              }
            />
          </BaseUiAvatar.Root>
        )}
      </LoadingRegion>

      {imageUrl
        ? (onSelect || onRemoveFile) && (
            <Menu.Root>
              <Menu.Trigger
                className={styles.cameraButton}
                aria-label={`Change ${subject}`}
                disabled={disabled || isLoading}
              >
                <LuCamera aria-hidden />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner align="start" sideOffset={6}>
                  <Menu.Popup className={styles.menu}>
                    {onSelect && (
                      <Menu.Item
                        className={styles.menuItem}
                        onClick={() => setIsPickerOpen(true)}
                      >
                        <span className={styles.label}>Change {subject}</span>
                      </Menu.Item>
                    )}
                    {onRemoveFile && (
                      <Menu.Item className={styles.menuItemDanger} onClick={onRemoveFile}>
                        <span className={styles.label}>Remove {subject}</span>
                      </Menu.Item>
                    )}
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          )
        : onSelect && (
            <button
              type="button"
              className={styles.cameraButton}
              aria-label={`Add ${subject}`}
              disabled={disabled || isLoading}
              onClick={() => setIsPickerOpen(true)}
            >
              <LuCamera aria-hidden />
            </button>
          )}

      {onSelect && (
        <MediaPickerFormDialog
          open={isPickerOpen}
          onOpenChange={setIsPickerOpen}
          onSelect={onSelect}
        />
      )}
    </div>
  );
}
