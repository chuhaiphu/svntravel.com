'use client';

import {
  BRAND_COUNT_MAX,
  replaceBrandsSchema,
  type SiteSettingBrandResponse,
  type SiteSettingResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { LuPlus, LuSave } from 'react-icons/lu';

import { replaceBrandsActionPrivate } from '@/actions/site-setting-actions';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { Button } from '@/components/primitive/button/button';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateMovedList } from '@/utils/generator/generate-moved-list';

import {
  BrandItem,
  type BrandFieldErrors,
  type BrandFieldName,
  type BrandRow,
} from './brand-item/brand-item';
import styles from './brands-page-content.module.css';

const generateImagePickerTriggerId = (brandId: string) => `brand-${brandId}`;

const generateBrandRow = (brand: SiteSettingBrandResponse): BrandRow => ({
  id: brand.id,
  name: brand.name,
  href: brand.href ?? '',
  logoUrl: brand.logoUrl ?? '',
});

interface BrandsPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function BrandsPageContent({ siteSetting }: BrandsPageContentProps) {
  const { can } = useCurrentActorContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const idPrefix = useId();
  const addBrandButtonId = useId();
  const [brandList, setBrandList] = useState(() => siteSetting.brands.map(generateBrandRow));
  const [brandErrorMap, setBrandErrorMap] = useState<Record<string, BrandFieldErrors>>({});
  const [listError, setListError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const generateRemoveButtonId = (brandId: string) => `${idPrefix}-remove-${brandId}`;

  function handleAddBrand() {
    setBrandList((currentList) => [
      ...currentList,
      { id: crypto.randomUUID(), name: '', href: '', logoUrl: '' },
    ]);
  }

  function handleChangeBrand(id: string, field: BrandFieldName, value: string) {
    setBrandList((currentList) =>
      currentList.map((brand) => (brand.id === id ? { ...brand, [field]: value } : brand)),
    );
  }

  function handleImagePickerOpen(triggerId: string) {
    setPickerTriggerId(triggerId);
    setIsPickerOpen(true);
  }

  function handleMediaSelect(media: MediaPickerItem) {
    const targetBrand = brandList.find(
      (brand) => generateImagePickerTriggerId(brand.id) === pickerTriggerId,
    );
    if (targetBrand) handleChangeBrand(targetBrand.id, 'logoUrl', media.url);
  }

  function handleMoveBrand(fromIndex: number, toIndex: number) {
    setBrandList((currentList) => generateMovedList(currentList, fromIndex, toIndex));
  }

  function handleRemoveBrand(id: string) {
    const removedIndex = brandList.findIndex((brand) => brand.id === id);
    const nextBrandList = brandList.filter((brand) => brand.id !== id);
    const nextFocusBrand = nextBrandList[removedIndex] ?? nextBrandList[removedIndex - 1];

    flushSync(() => setBrandList(nextBrandList));
    document
      .getElementById(
        nextFocusBrand ? generateRemoveButtonId(nextFocusBrand.id) : addBrandButtonId,
      )
      ?.focus();
    setBrandErrorMap((currentErrorMap) => {
      const { [id]: removedErrors, ...restErrorMap } = currentErrorMap;
      void removedErrors;

      return restErrorMap;
    });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = replaceBrandsSchema.safeParse({
      value: brandList.map((brand) => ({
        id: brand.id,
        name: brand.name,
        href: brand.href.trim() || undefined,
        logoUrl: brand.logoUrl || undefined,
      })),
    });

    if (!result.success) {
      const nextBrandErrorMap: Record<string, BrandFieldErrors> = {};
      let nextListError: string | null = null;

      for (const issue of result.error.issues) {
        const [, brandIndex, field] = issue.path;
        const brand = typeof brandIndex === 'number' ? brandList[brandIndex] : undefined;
        if (!brand) {
          nextListError ??= issue.message;
          continue;
        }

        const brandErrors = (nextBrandErrorMap[brand.id] ??= {});
        brandErrors[field as BrandFieldName] ??= issue.message;
      }

      setBrandErrorMap(nextBrandErrorMap);
      setListError(nextListError);
      return;
    }

    setBrandErrorMap({});
    setListError(null);

    startTransition(async () => {
      const response = await replaceBrandsActionPrivate(result.data);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Brands saved.' });
    });
  }

  const canUpdateSiteSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SITE_SETTING);

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {canUpdateSiteSetting && (
        <div className={styles.actions}>
          <Button
            id={addBrandButtonId}
            onClick={handleAddBrand}
            disabled={isPending || brandList.length >= BRAND_COUNT_MAX}
            tone="brand"
            variant="solid"
            leftSection={<LuPlus aria-hidden />}
          >
            Add new
          </Button>

          <Button
            type="submit"
            isLoading={isPending}
            tone="brand"
            variant="solid"
            leftSection={<LuSave aria-hidden />}
          >
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      )}

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <p className={styles.description}>
        Shown in the marquee on the home page. A brand without a image shows its name. Up to{' '}
        {BRAND_COUNT_MAX} brands.
      </p>

      {brandList.length === 0 ? (
        <p className={styles.empty}>No brands yet.</p>
      ) : (
        <ul className={styles.brandList} inert={isPending} aria-label="Brands">
          {brandList.map((brand, index) => (
            <BrandItem
              key={brand.id}
              brand={brand}
              index={index}
              brandCount={brandList.length}
              fieldErrors={brandErrorMap[brand.id]}
              canUpdate={canUpdateSiteSetting}
              onChange={(field, value) => handleChangeBrand(brand.id, field, value)}
              onMove={(toIndex) => handleMoveBrand(index, toIndex)}
              removeButtonId={generateRemoveButtonId(brand.id)}
              onRemove={() => handleRemoveBrand(brand.id)}
              pickerTrigger={{
                handle: pickerHandle,
                id: generateImagePickerTriggerId(brand.id),
              }}
              onImagePickerOpen={() =>
                handleImagePickerOpen(generateImagePickerTriggerId(brand.id))
              }
            />
          ))}
        </ul>
      )}

      {listError && (
        <p className={styles.formError} role="alert">
          {listError}
        </p>
      )}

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
