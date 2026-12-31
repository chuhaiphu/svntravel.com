'use client';

import type { MediaResponse, PaginatedResponse, SortOrder } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { LuPlus } from 'react-icons/lu';

import { Button } from '@/components/primitive/button/button';
import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { IMAGE_SKELETON_PLACEHOLDER } from '@/constants/image-constants';
import { MEDIA_PAGE_SIZE_OPTION_LIST } from '@/constants/media-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';

import styles from './media-page-content.module.css';
import { UploadMediaDialog } from './upload-media-dialog/upload-media-dialog';

const DEFAULT_SORT_FIELD = 'createdAt';

const SORT_OPTION_LIST = [
  { value: 'createdAt', label: 'Newest first' },
  { value: 'name', label: 'File name A–Z' },
];

const SORT_ORDER_MAP: Record<string, SortOrder> = {
  createdAt: 'desc',
  name: 'asc',
};

interface MediaPageContentProps {
  mediaPage: PaginatedResponse<MediaResponse>;
  sortBy?: string;
}

export function MediaPageContent({ mediaPage, sortBy }: MediaPageContentProps) {
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setPage, setLimit, setFilter } = useCollectionParam();
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const { items: mediaList, meta } = mediaPage;
  const hasNarrowingFilter = Boolean(param.search);

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.actions}>
          {can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.MEDIA) && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsUploadOpen(true)}
              >
                Add new
              </Button>
              <UploadMediaDialog open={isUploadOpen} onOpenChange={setIsUploadOpen} />
            </>
          )}
        </div>

        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by title or file name"
            aria-label="Search images"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          <SingleSelect
            value={sortBy ?? DEFAULT_SORT_FIELD}
            onValueChange={(value) =>
              setFilter({ sortBy: value, sortOrder: SORT_ORDER_MAP[value] })
            }
            options={SORT_OPTION_LIST}
            ariaLabel="Sort images"
            classNames={{ trigger: styles.filter }}
          />
        </div>
      </div>

      <LoadingRegion isLoading={isPending}>
        {mediaList.length === 0 ? (
          <p className={styles.empty}>
            {hasNarrowingFilter ? 'No images match the search.' : 'No images yet.'}
          </p>
        ) : (
          <ul className={styles.grid} aria-label="Images">
            {mediaList.map((media) => (
              <li key={media.id} className={styles.item}>
                <Link href={`/media/${media.id}` as Route} className={styles.card}>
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
                </Link>
              </li>
            ))}
          </ul>
        )}
      </LoadingRegion>

      <Pagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        totalCount={meta.total}
        countLabel="images"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        pageSizeOptionList={MEDIA_PAGE_SIZE_OPTION_LIST}
        pageSizeAriaLabel="Images per page"
        isLoading={isPending}
      />
    </div>
  );
}
