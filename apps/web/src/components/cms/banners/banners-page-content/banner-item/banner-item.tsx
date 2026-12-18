import { LuArrowDown, LuArrowUp, LuTrash2 } from 'react-icons/lu';

import {
  ImageUpload,
  type ImageUploadPickerTrigger,
} from '@/components/cms/_shared/image-upload/image-upload';
import { Button } from '@/components/primitive/button/button';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';

import styles from './banner-item.module.css';

export type BannerFieldName = 'imageUrl' | 'title' | 'subTitle' | 'href';

export type BannerRow = { id: string } & Record<BannerFieldName, string>;

export type BannerFieldErrors = Partial<Record<BannerFieldName, string>>;

interface BannerItemProps {
  banner: BannerRow;
  index: number;
  bannerCount: number;
  fieldErrors?: BannerFieldErrors;
  canUpdate: boolean;
  onChange: (field: BannerFieldName, value: string) => void;
  onMove: (toIndex: number) => void;
  removeButtonId: string;
  onRemove: () => void;
  pickerTrigger: ImageUploadPickerTrigger;
  onImagePickerOpen: () => void;
}

export function BannerItem({
  banner,
  index,
  bannerCount,
  fieldErrors,
  canUpdate,
  onChange,
  onMove,
  removeButtonId,
  onRemove,
  pickerTrigger,
  onImagePickerOpen,
}: BannerItemProps) {
  const position = index + 1;
  const isDisabled = !canUpdate;
  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  return (
    <li>
      <section className={styles.item}>
        <header className={styles.header}>
          <h2 className={styles.title}>Banner {position}</h2>

          {canUpdate && (
            <div className={styles.itemActions}>
              <Tooltip content="Move up">
                <Button
                  aria-label={`Move banner ${position} up`}
                  onClick={() => onMove(index - 1)}
                  disabled={index === 0}
                  tone="brand"
                  variant="ghost"
                  leftSection={<LuArrowUp aria-hidden />}
                />
              </Tooltip>

              <Tooltip content="Move down">
                <Button
                  aria-label={`Move banner ${position} down`}
                  onClick={() => onMove(index + 1)}
                  disabled={index === bannerCount - 1}
                  tone="brand"
                  variant="ghost"
                  leftSection={<LuArrowDown aria-hidden />}
                />
              </Tooltip>

              <Tooltip content="Remove banner">
                <Button
                  id={removeButtonId}
                  aria-label={`Remove banner ${position}`}
                  onClick={onRemove}
                  tone="danger"
                  variant="ghost"
                  leftSection={<LuTrash2 aria-hidden />}
                />
              </Tooltip>
            </div>
          )}
        </header>

        <div className={styles.body}>
          <div className={styles.imageField}>
            <ImageUpload
              size="lg"
              imageUrl={banner.imageUrl || null}
              pickerTrigger={canUpdate ? pickerTrigger : undefined}
              onImagePickerOpen={canUpdate ? onImagePickerOpen : undefined}
              onRemoveFile={canUpdate ? () => onChange('imageUrl', '') : undefined}
            />
            {fieldErrors?.imageUrl && (
              <span className={styles.error} role="alert">
                {fieldErrors.imageUrl}
              </span>
            )}
          </div>

          <div className={styles.fields}>
            <div className={styles.row}>
              <TextInput
                label="Title"
                value={banner.title}
                onChange={(event) => onChange('title', event.target.value)}
                error={fieldErrors?.title}
                disabled={isDisabled}
                classNames={fieldClassNames}
              />

              <TextInput
                label="Sub Title"
                value={banner.subTitle}
                onChange={(event) => onChange('subTitle', event.target.value)}
                error={fieldErrors?.subTitle}
                disabled={isDisabled}
                classNames={fieldClassNames}
              />
            </div>

            <TextInput
              label="Link"
              type="url"
              value={banner.href}
              onChange={(event) => onChange('href', event.target.value)}
              error={fieldErrors?.href}
              disabled={isDisabled}
              classNames={fieldClassNames}
            />
          </div>
        </div>
      </section>
    </li>
  );
}
