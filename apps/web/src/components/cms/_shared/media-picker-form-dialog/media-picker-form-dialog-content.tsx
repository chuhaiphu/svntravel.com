'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import type { MediaResponse, PaginatedResponse } from '@svntravel/contract';
import Image from 'next/image';
import { useState, type SubmitEvent, type TransitionStartFunction } from 'react';

import { MediaUpload } from '@/components/cms/_shared/media-upload/media-upload';
import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SegmentedControl } from '@/components/primitive/segmented-control/segmented-control';
import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { MEDIA_PAGE_SIZE_OPTION_LIST } from '@/constants/media-constants';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';

import styles from './media-picker-form-dialog-content.module.css';

export const MEDIA_PICKER_FORM_ID = 'media-picker-form';

const LIBRARY_TAB = 'library';
const UPLOAD_TAB = 'upload';

const TAB_OPTION_LIST = [
  { value: LIBRARY_TAB, label: 'Library' },
  { value: UPLOAD_TAB, label: 'Upload' },
];

interface MediaPickerFormDialogContentProps {
  mediaPage: PaginatedResponse<MediaPickerItem> | null;
  mediaPageSearch: string | undefined;
  errorMessage: string | null;
  isLoading: boolean;
  isUploading: boolean;
  startUploadTransition: TransitionStartFunction;
  onSearchChange: (searchTerm: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
  onUploadSuccess: () => void;
  onSelect: (media: MediaPickerItem) => void;
}

export function MediaPickerFormDialogContent({
  mediaPage,
  mediaPageSearch,
  errorMessage,
  isLoading,
  isUploading,
  startUploadTransition,
  onSearchChange,
  onPageChange,
  onPageSizeChange,
  onUploadSuccess,
  onSelect,
}: MediaPickerFormDialogContentProps) {
  const [tabValue, setTabValue] = useState(LIBRARY_TAB);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaPickerItem | null>(null);
  const [selectError, setSelectError] = useState<string | null>(null);

  function handleSearchTermChange(nextSearchTerm: string) {
    setSearchTerm(nextSearchTerm);
    onSearchChange(nextSearchTerm);
  }

  function handleSelectedMediaChange(mediaId: string | null) {
    setSelectedMedia(mediaPage?.items.find((media) => media.id === mediaId) ?? null);
    setSelectError(null);
  }

  function handleUploadSuccess(uploadedMediaList: MediaResponse[]) {
    setSearchTerm('');
    onUploadSuccess();
    setSelectedMedia(uploadedMediaList[0]);
    setSelectError(null);
    setTabValue(LIBRARY_TAB);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!selectedMedia) {
      setSelectError('Choose an image.');
      setTabValue(LIBRARY_TAB);
      return;
    }

    onSelect(selectedMedia);
  }

  function renderMediaPage() {
    if (!mediaPage) {
      return (
        <LoadingRegion isLoading={isLoading}>
          <p className={styles.loadError} role="alert">
            {errorMessage}
          </p>
        </LoadingRegion>
      );
    }

    return (
      <>
        <form
          id={MEDIA_PICKER_FORM_ID}
          className={styles.selection}
          onSubmit={handleSubmit}
          noValidate
        >
          {selectError && (
            <p className={styles.formError} role="alert">
              {selectError}
            </p>
          )}

          <LoadingRegion isLoading={isLoading}>
            {mediaPage.items.length === 0 ? (
              <p className={styles.empty}>
                {mediaPageSearch ? 'No images match the search.' : 'No images yet.'}
              </p>
            ) : (
              <RadioGroup<string | null>
                value={selectedMedia?.id ?? null}
                onValueChange={handleSelectedMediaChange}
                aria-label="Images"
                className={styles.grid}
              >
                {mediaPage.items.map((media) => (
                  <Radio.Root key={media.id} value={media.id} className={styles.card}>
                    <span className={styles.preview}>
                      <Image
                        src={media.url}
                        alt=""
                        fill
                        sizes="(max-width: 39rem) 50vw, 17vw"
                        placeholder={IMAGE_SKELETON_PLACEHOLDER}
                        className={styles.image}
                      />
                    </span>
                    <span className={styles.title}>{media.title ?? media.name}</span>
                    {media.title && <span className={styles.fileName}>{media.name}</span>}
                  </Radio.Root>
                ))}
              </RadioGroup>
            )}
          </LoadingRegion>
        </form>

        <Pagination
          currentPage={mediaPage.meta.page}
          totalPages={mediaPage.meta.totalPages}
          totalCount={mediaPage.meta.total}
          countLabel="images"
          onPageChange={onPageChange}
          pageSize={mediaPage.meta.limit}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptionList={MEDIA_PAGE_SIZE_OPTION_LIST}
          pageSizeAriaLabel="Images per page"
          isLoading={isLoading}
        />
      </>
    );
  }

  const libraryPanel = (
    <div className={styles.library}>
      <SearchInput
        value={searchTerm}
        placeholder="Search by title or file name"
        aria-label="Search images"
        onChange={(event) => handleSearchTermChange(event.target.value)}
      />

      {renderMediaPage()}
    </div>
  );

  return (
    <div className={styles.sections}>
      <SegmentedControl
        value={tabValue}
        onValueChange={setTabValue}
        options={TAB_OPTION_LIST}
        ariaLabel="Image source"
        disabled={isUploading}
      />
      {tabValue === LIBRARY_TAB ? (
        libraryPanel
      ) : (
        <MediaUpload
          isUploading={isUploading}
          startUploadTransition={startUploadTransition}
          onUploadSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
}
