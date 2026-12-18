import { LuArrowDown, LuArrowUp, LuTrash2 } from 'react-icons/lu';

import {
  ImageUpload,
  type ImageUploadPickerTrigger,
} from '@/components/cms/_shared/image-upload/image-upload';
import { Button } from '@/components/primitive/button/button';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';

import styles from './brand-item.module.css';

export type BrandFieldName = 'name' | 'href' | 'logoUrl';

export type BrandRow = { id: string } & Record<BrandFieldName, string>;

export type BrandFieldErrors = Partial<Record<BrandFieldName, string>>;

interface BrandItemProps {
  brand: BrandRow;
  index: number;
  brandCount: number;
  fieldErrors?: BrandFieldErrors;
  canUpdate: boolean;
  onChange: (field: BrandFieldName, value: string) => void;
  onMove: (toIndex: number) => void;
  removeButtonId: string;
  onRemove: () => void;
  pickerTrigger: ImageUploadPickerTrigger;
  onImagePickerOpen: () => void;
}

export function BrandItem({
  brand,
  index,
  brandCount,
  fieldErrors,
  canUpdate,
  onChange,
  onMove,
  removeButtonId,
  onRemove,
  pickerTrigger,
  onImagePickerOpen,
}: BrandItemProps) {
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
          <h2 className={styles.title}>Brand {position}</h2>

          {canUpdate && (
            <div className={styles.itemActions}>
              <Tooltip content="Move up">
                <Button
                  aria-label={`Move brand ${position} up`}
                  onClick={() => onMove(index - 1)}
                  disabled={index === 0}
                  tone="brand"
                  variant="ghost"
                  leftSection={<LuArrowUp aria-hidden />}
                />
              </Tooltip>

              <Tooltip content="Move down">
                <Button
                  aria-label={`Move brand ${position} down`}
                  onClick={() => onMove(index + 1)}
                  disabled={index === brandCount - 1}
                  tone="brand"
                  variant="ghost"
                  leftSection={<LuArrowDown aria-hidden />}
                />
              </Tooltip>

              <Tooltip content="Remove brand">
                <Button
                  id={removeButtonId}
                  aria-label={`Remove brand ${position}`}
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
              imageUrl={brand.logoUrl || null}
              pickerTrigger={canUpdate ? pickerTrigger : undefined}
              onImagePickerOpen={canUpdate ? onImagePickerOpen : undefined}
              onRemoveFile={canUpdate ? () => onChange('logoUrl', '') : undefined}
            />
            {fieldErrors?.logoUrl && (
              <span className={styles.error} role="alert">
                {fieldErrors.logoUrl}
              </span>
            )}
          </div>

          <div className={styles.row}>
            <TextInput
              label="Name"
              value={brand.name}
              onChange={(event) => onChange('name', event.target.value)}
              error={fieldErrors?.name}
              required
              disabled={isDisabled}
              classNames={fieldClassNames}
            />

            <TextInput
              label="Link"
              type="url"
              value={brand.href}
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
