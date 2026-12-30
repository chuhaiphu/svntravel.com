'use client';

import {
  BANNER_COUNT_MAX,
  replaceBannersSchema,
  type SiteSettingBannerResponse,
  type SiteSettingResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useId, useState, useTransition, type SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { LuPlus, LuSave } from 'react-icons/lu';

import { replaceBannersActionPrivate } from '@/actions/site-setting-actions';
import { MediaPickerFormDialog } from '@/components/cms/_shared/media-picker-form-dialog/media-picker-form-dialog';
import { Button } from '@/components/primitive/button/button';
import { createDialogHandle } from '@/components/primitive/dialog/dialog';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateMovedList } from '@/utils/generator/generate-moved-list';

import {
  BannerItem,
  type BannerFieldErrors,
  type BannerFieldName,
  type BannerRow,
} from './banner-item/banner-item';
import styles from './banners-page-content.module.css';

const generateImagePickerTriggerId = (bannerId: string) => `banner-${bannerId}`;

const generateBannerRow = (banner: SiteSettingBannerResponse): BannerRow => ({
  id: banner.id,
  imageUrl: banner.imageUrl,
  title: banner.title ?? '',
  subTitle: banner.subTitle ?? '',
  href: banner.href ?? '',
});

interface BannersPageContentProps {
  siteSetting: SiteSettingResponse;
}

export function BannersPageContent({ siteSetting }: BannersPageContentProps) {
  const { can } = useCurrentActorContext();
  const [pickerHandle] = useState(createDialogHandle);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTriggerId, setPickerTriggerId] = useState<string | null>(null);
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const idPrefix = useId();
  const addBannerButtonId = useId();
  const [bannerList, setBannerList] = useState(() =>
    siteSetting.banners.map(generateBannerRow),
  );
  const [bannerErrorMap, setBannerErrorMap] = useState<Record<string, BannerFieldErrors>>({});
  const [listError, setListError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const generateRemoveButtonId = (bannerId: string) => `${idPrefix}-remove-${bannerId}`;

  function handleAddBanner() {
    setBannerList((currentList) => [
      ...currentList,
      { id: crypto.randomUUID(), imageUrl: '', title: '', subTitle: '', href: '' },
    ]);
  }

  function handleChangeBanner(id: string, field: BannerFieldName, value: string) {
    setBannerList((currentList) =>
      currentList.map((banner) => (banner.id === id ? { ...banner, [field]: value } : banner)),
    );
  }

  function handleImagePickerOpen(triggerId: string) {
    setPickerTriggerId(triggerId);
    setIsPickerOpen(true);
  }

  function handleMediaSelect(media: MediaPickerItem) {
    const targetBanner = bannerList.find(
      (banner) => generateImagePickerTriggerId(banner.id) === pickerTriggerId,
    );
    if (targetBanner) handleChangeBanner(targetBanner.id, 'imageUrl', media.url);
  }

  function handleMoveBanner(fromIndex: number, toIndex: number) {
    setBannerList((currentList) => generateMovedList(currentList, fromIndex, toIndex));
  }

  function handleRemoveBanner(id: string) {
    const removedIndex = bannerList.findIndex((banner) => banner.id === id);
    const nextBannerList = bannerList.filter((banner) => banner.id !== id);
    const nextFocusBanner = nextBannerList[removedIndex] ?? nextBannerList[removedIndex - 1];

    flushSync(() => setBannerList(nextBannerList));
    document
      .getElementById(
        nextFocusBanner ? generateRemoveButtonId(nextFocusBanner.id) : addBannerButtonId,
      )
      ?.focus();
    setBannerErrorMap((currentErrorMap) => {
      const { [id]: removedErrors, ...restErrorMap } = currentErrorMap;
      void removedErrors;

      return restErrorMap;
    });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = replaceBannersSchema.safeParse({
      value: bannerList.map((banner) => ({
        id: banner.id,
        imageUrl: banner.imageUrl,
        href: banner.href.trim() || undefined,
        title: banner.title.trim() || undefined,
        subTitle: banner.subTitle.trim() || undefined,
      })),
    });

    if (!result.success) {
      const nextBannerErrorMap: Record<string, BannerFieldErrors> = {};
      let nextListError: string | null = null;

      for (const issue of result.error.issues) {
        const [, bannerIndex, field] = issue.path;
        const banner = typeof bannerIndex === 'number' ? bannerList[bannerIndex] : undefined;
        if (!banner) {
          nextListError ??= issue.message;
          continue;
        }

        const bannerErrors = (nextBannerErrorMap[banner.id] ??= {});
        bannerErrors[field as BannerFieldName] ??= issue.message;
      }

      setBannerErrorMap(nextBannerErrorMap);
      setListError(nextListError);
      return;
    }

    setBannerErrorMap({});
    setListError(null);

    startTransition(async () => {
      const response = await replaceBannersActionPrivate(result.data);

      if (!response.success) {
        startTransition(() => setFormError(response.error));
        return;
      }

      showToast({ variant: 'success', description: 'Banners saved.' });
    });
  }

  const canUpdateSiteSetting = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.SITE_SETTING);

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {canUpdateSiteSetting && (
        <div className={styles.actions}>
          <Button
            id={addBannerButtonId}
            onClick={handleAddBanner}
            disabled={isPending || bannerList.length >= BANNER_COUNT_MAX}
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
        Shown in the carousel at the top of the landing page, in this order. Up to{' '}
        {BANNER_COUNT_MAX} banners.
      </p>

      {bannerList.length === 0 ? (
        <p className={styles.empty}>No banners yet.</p>
      ) : (
        <ul className={styles.bannerList} inert={isPending} aria-label="Banners">
          {bannerList.map((banner, index) => (
            <BannerItem
              key={banner.id}
              banner={banner}
              index={index}
              bannerCount={bannerList.length}
              fieldErrors={bannerErrorMap[banner.id]}
              canUpdate={canUpdateSiteSetting}
              onChange={(field, value) => handleChangeBanner(banner.id, field, value)}
              onMove={(toIndex) => handleMoveBanner(index, toIndex)}
              removeButtonId={generateRemoveButtonId(banner.id)}
              onRemove={() => handleRemoveBanner(banner.id)}
              pickerTrigger={{
                handle: pickerHandle,
                id: generateImagePickerTriggerId(banner.id),
              }}
              onImagePickerOpen={() =>
                handleImagePickerOpen(generateImagePickerTriggerId(banner.id))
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
