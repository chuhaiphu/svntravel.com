'use client';

import type { PaginatedResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useEffect, useState, useTransition } from 'react';
import { LuImage } from 'react-icons/lu';
import { useDebouncedCallback } from 'use-debounce';

import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader, type DialogHandle } from '@/components/primitive/dialog/dialog';
import { SEARCH_DEBOUNCE_MS } from '@/constants/filter-constants';
import { DEFAULT_MEDIA_PICKER_PAGE_SIZE } from '@/constants/media-constants';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatErrorMessage } from '@/utils/formatter/format-error-message';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

import {
  MEDIA_PICKER_FORM_ID,
  MediaPickerFormDialogContent,
} from './media-picker-form-dialog-content';

interface MediaPageQuery {
  page: number;
  limit: number;
  search: string | undefined;
}

const INITIAL_MEDIA_PAGE_QUERY: MediaPageQuery = {
  page: 1,
  limit: DEFAULT_MEDIA_PICKER_PAGE_SIZE,
  search: undefined,
};

interface MediaPickerFormDialogProps {
  handle: DialogHandle;
  triggerId: string | null;
  open: boolean;
  onOpenChange: (isOpen: boolean, triggerId: string | null) => void;
  onSelect: (media: MediaPickerItem) => void;
}

export function MediaPickerFormDialog({
  handle,
  triggerId,
  open,
  onOpenChange,
  onSelect,
}: MediaPickerFormDialogProps) {
  const { can } = useCurrentActorContext();
  // A new object starts a read, even with the same values, as after an upload.
  const [mediaPageQuery, setMediaPageQuery] = useState(INITIAL_MEDIA_PAGE_QUERY);
  const [mediaPage, setMediaPage] = useState<PaginatedResponse<MediaPickerItem> | null>(null);
  const [mediaPageSearch, setMediaPageSearch] = useState<string | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, startUploadTransition] = useTransition();

  const canReadMedia = can(PERMISSION_ACTION.READ, PERMISSION_RESOURCE.MEDIA);

  useEffect(() => {
    if (!open || !canReadMedia) return;

    const abortController = new AbortController();
    const queryString = generateFilterQueryString({ ...mediaPageQuery });

    async function loadMediaPage() {
      try {
        const response = await fetch(`/api/media${queryString}`, {
          signal: abortController.signal,
        });
        if (response.redirected) {
          window.location.reload();
          return;
        }

        const body = await response.json();
        if (response.ok) {
          setMediaPage(body);
          setMediaPageSearch(mediaPageQuery.search);
          setLoadError(null);
        } else {
          setMediaPage(null);
          setLoadError(formatErrorMessage(body.error));
        }
      } catch {
        if (abortController.signal.aborted) return;

        setMediaPage(null);
        setLoadError(formatErrorMessage(null));
      }

      setIsLoading(false);
    }

    loadMediaPage();

    return () => abortController.abort();
  }, [open, canReadMedia, mediaPageQuery]);

  // A change of the query starts a read, so `isLoading` is set in the same event.
  // Without the permission to read media, no read starts.
  function updateMediaPageQuery(nextFields: Partial<MediaPageQuery>) {
    if (!canReadMedia) return;

    setMediaPageQuery((currentQuery) => ({ ...currentQuery, ...nextFields }));
    setIsLoading(true);
  }

  const handleSearchChange = useDebouncedCallback(
    (searchTerm: string) =>
      updateMediaPageQuery({ page: 1, search: searchTerm.trim() || undefined }),
    SEARCH_DEBOUNCE_MS,
  );

  function handleOpenChange(isNextOpen: boolean, nextTriggerId: string | null) {
    onOpenChange(isNextOpen, nextTriggerId);
    if (isNextOpen) return;

    handleSearchChange.cancel();
    setMediaPageQuery(INITIAL_MEDIA_PAGE_QUERY);
  }

  // The images stay on screen until the closing animation ends.
  // The next opening then starts with the Loader.
  function handleOpenChangeComplete(isOpen: boolean) {
    if (isOpen) return;

    setMediaPage(null);
    setLoadError(null);
    setIsLoading(false);
  }

  function handlePageChange(page: number) {
    updateMediaPageQuery({ page });
  }

  function handlePageSizeChange(limit: number) {
    updateMediaPageQuery({ page: 1, limit });
  }

  function handleUploadSuccess() {
    handleSearchChange.cancel();
    updateMediaPageQuery({ page: 1, search: undefined });
  }

  function handleSelect(media: MediaPickerItem) {
    onSelect(media);
    handleOpenChange(false, triggerId);
  }

  const errorMessage = canReadMedia
    ? loadError
    : 'You need permission to view media to choose an image.';
  // Right after the dialog opens, it has neither images nor an error to show.
  const isFirstPageLoading = mediaPage === null && errorMessage === null;

  return (
    <Dialog
      handle={handle}
      triggerId={triggerId}
      open={open}
      isLoading={isFirstPageLoading}
      isLocked={isUploading}
      onOpenChange={(isNextOpen, eventDetails) =>
        handleOpenChange(isNextOpen, eventDetails.trigger?.id ?? triggerId)
      }
      onOpenChangeComplete={handleOpenChangeComplete}
      renderHeader={() => <DialogHeader icon={LuImage} title="Media" />}
      size="xxl"
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false, triggerId)} disabled={isUploading}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={MEDIA_PICKER_FORM_ID}
            disabled={!mediaPage || isUploading}
            tone="brand"
            variant="solid"
          >
            Select
          </Button>
        </>
      )}
    >
      <MediaPickerFormDialogContent
        mediaPage={mediaPage}
        mediaPageSearch={mediaPageSearch}
        errorMessage={errorMessage}
        isLoading={isLoading}
        isUploading={isUploading}
        startUploadTransition={startUploadTransition}
        onSearchChange={handleSearchChange}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onUploadSuccess={handleUploadSuccess}
        onSelect={handleSelect}
      />
    </Dialog>
  );
}
