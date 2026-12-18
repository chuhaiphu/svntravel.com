'use client';

import type { PaginatedResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useEffect, useState } from 'react';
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

interface MediaPageState {
  query: MediaPageQuery;
  mediaPage: PaginatedResponse<MediaPickerItem> | null;
  errorCode: string | null;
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
  const [mediaPageQuery, setMediaPageQuery] = useState(INITIAL_MEDIA_PAGE_QUERY);
  const [mediaPageState, setMediaPageState] = useState<MediaPageState | null>(null);

  const canReadMedia = can(PERMISSION_ACTION.READ, PERMISSION_RESOURCE.MEDIA);
  const isMediaPageCurrent = mediaPageState?.query === mediaPageQuery;

  useEffect(() => {
    if (!open || !canReadMedia) return;

    const abortController = new AbortController();
    const queryString = generateFilterQueryString({ ...mediaPageQuery });

    async function loadMediaPage(loadedQuery: MediaPageQuery) {
      try {
        const response = await fetch(`/api/media${queryString}`, {
          signal: abortController.signal,
        });
        if (response.redirected) {
          window.location.reload();
          return;
        }

        const body = await response.json();
        if (!response.ok) {
          setMediaPageState({
            query: loadedQuery,
            mediaPage: null,
            errorCode: body.error ?? null,
          });
          return;
        }

        setMediaPageState({ query: loadedQuery, mediaPage: body, errorCode: null });
      } catch {
        if (abortController.signal.aborted) return;

        setMediaPageState({ query: loadedQuery, mediaPage: null, errorCode: null });
      }
    }

    loadMediaPage(mediaPageQuery);

    return () => abortController.abort();
  }, [open, canReadMedia, mediaPageQuery]);

  const handleSearchChange = useDebouncedCallback(
    (searchTerm: string) =>
      setMediaPageQuery((currentQuery) => ({
        ...currentQuery,
        page: 1,
        search: searchTerm.trim() || undefined,
      })),
    SEARCH_DEBOUNCE_MS,
  );

  function handleOpenChange(isNextOpen: boolean, nextTriggerId: string | null) {
    onOpenChange(isNextOpen, nextTriggerId);
    if (isNextOpen) return;

    handleSearchChange.cancel();
    setMediaPageQuery(INITIAL_MEDIA_PAGE_QUERY);
  }

  function handlePageChange(page: number) {
    setMediaPageQuery((currentQuery) => ({ ...currentQuery, page }));
  }

  function handlePageSizeChange(limit: number) {
    setMediaPageQuery((currentQuery) => ({ ...currentQuery, page: 1, limit }));
  }

  function handleUploadSuccess() {
    handleSearchChange.cancel();
    setMediaPageQuery((currentQuery) => ({ ...currentQuery, page: 1, search: undefined }));
  }

  function handleSelect(media: MediaPickerItem) {
    onSelect(media);
    handleOpenChange(false, triggerId);
  }

  const mediaPage = mediaPageState?.mediaPage ?? null;
  const errorMessage = canReadMedia
    ? formatErrorMessage(mediaPageState?.errorCode ?? null)
    : 'You need permission to view media to choose an image.';
  const isLoading = canReadMedia && !isMediaPageCurrent;

  return (
    <Dialog
      handle={handle}
      triggerId={triggerId}
      open={open}
      onOpenChange={(isNextOpen, eventDetails) =>
        handleOpenChange(isNextOpen, eventDetails.trigger?.id ?? triggerId)
      }
      renderHeader={() => <DialogHeader icon={LuImage} title="Media" />}
      size="xxl"
      renderFooter={() => (
        <>
          <Button onClick={() => handleOpenChange(false, triggerId)}>Cancel</Button>
          <Button
            type="submit"
            form={MEDIA_PICKER_FORM_ID}
            disabled={!mediaPage}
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
        mediaPageSearch={mediaPageState?.query.search}
        errorMessage={errorMessage}
        isLoading={isLoading}
        onSearchChange={handleSearchChange}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onUploadSuccess={handleUploadSuccess}
        onSelect={handleSelect}
      />
    </Dialog>
  );
}
