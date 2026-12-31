'use client';

import type {
  PaginatedResponse,
  TourCategoryResponse,
  TourResponse,
  UserResponse,
  Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuListChecks, LuPlus, LuTrash2 } from 'react-icons/lu';

import { DeleteTourDialog } from '@/components/cms/tours/delete-tour-dialog/delete-tour-dialog';
import { TourFormDialog } from '@/components/cms/tours/tour-form-dialog/tour-form-dialog';
import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { ALL_FILTER_VALUE } from '@/constants/filter-constants';
import {
  VisibilityBadgeTone,
  VisibilityDisplay,
  VisibilityOptions,
} from '@/constants/visibility-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatDate } from '@/utils/formatter/format-date';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';
import { generateTreeList } from '@/utils/generator/generate-tree-list';
import { generateTreeOptionList } from '@/utils/generator/generate-tree-option-list';

import styles from './tours-page-content.module.css';

const VISIBILITY_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All statuses' },
  ...VisibilityOptions,
];

interface ToursPageContentProps {
  tourPage: PaginatedResponse<TourResponse>;
  tourCategoryList: TourCategoryResponse[] | null;
  userList: UserResponse[] | null;
  filter: { tourCategoryId?: string; authorUserId?: string; visibility?: Visibility };
}

const generateTourDetailPath = (tour: TourResponse): Route => `/tours/${tour.id}` as Route;

export function ToursPageContent({
  tourPage,
  tourCategoryList,
  userList,
  filter,
}: ToursPageContentProps) {
  const router = useRouter();
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit, setFilter } =
    useCollectionParam();
  const [deletingTourId, setDeletingTourId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const canDeleteTour = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.TOUR);

  const tourCategoryTreeList = generateTreeList(tourCategoryList ?? []);
  const flatTourCategoryList = generateFlatTreeList(tourCategoryTreeList);

  const tourCategoryOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All categories' },
    ...generateTreeOptionList(flatTourCategoryList),
  ];

  const authorOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All authors' },
    ...(userList ?? []).map((user) => ({ value: user.id, label: user.fullName ?? user.email })),
  ];

  const columnList: DataTableColumn<TourResponse>[] = [
    {
      key: 'updatedAt',
      header: 'Updated',
      sortBy: 'updatedAt',
      width: '8rem',
      renderCell: (tour) => formatDate(tour.updatedAt),
    },
    {
      key: 'title',
      header: 'Title',
      sortBy: 'title',
      renderCell: (tour) => (
        <Link href={generateTourDetailPath(tour)} className={styles.name}>
          {tour.title}
        </Link>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      renderCell: (tour) =>
        tour.categories.length === 0 ? (
          <span className={styles.blank}>—</span>
        ) : (
          tour.categories.map((category) => category.title).join(', ')
        ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '8rem',
      renderCell: (tour) => (
        <Badge tone={VisibilityBadgeTone[tour.visibility]}>
          {VisibilityDisplay[tour.visibility]}
        </Badge>
      ),
    },
    {
      key: 'author',
      header: 'Author',
      renderCell: (tour) =>
        tour.author?.fullName ?? tour.author?.email ?? <span className={styles.blank}>—</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (tour) =>
        !canDeleteTour ? null : (
          <div className={styles.rowActions}>
            <Tooltip content="Delete">
              <Button
                tone="danger"
                variant="ghost"
                aria-label={`Delete ${tour.title}`}
                leftSection={<LuTrash2 aria-hidden />}
                onClick={() => setDeletingTourId(tour.id)}
              />
            </Tooltip>
            <DeleteTourDialog
              tour={tour}
              open={deletingTourId === tour.id}
              onOpenChange={() => setDeletingTourId(null)}
            />
          </div>
        ),
    },
  ];

  const { items: tourList, meta } = tourPage;
  const hasNarrowingFilter = Boolean(
    param.search || filter.tourCategoryId || filter.authorUserId || filter.visibility,
  );

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.actions}>
          {can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.TOUR) && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsCreateOpen(true)}
              >
                Add new
              </Button>
              <TourFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
            </>
          )}
        </div>

        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by title"
            aria-label="Search tours"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          {tourCategoryList && (
            <SingleSelect
              value={filter.tourCategoryId ?? ALL_FILTER_VALUE}
              onValueChange={(value) =>
                setFilter({ tourCategoryId: value === ALL_FILTER_VALUE ? undefined : value })
              }
              options={tourCategoryOptionList}
              ariaLabel="Filter by category"
              classNames={{ trigger: styles.filter }}
            />
          )}

          <SingleSelect
            value={filter.visibility ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              setFilter({ visibility: value === ALL_FILTER_VALUE ? undefined : value })
            }
            options={VISIBILITY_OPTION_LIST}
            ariaLabel="Filter by status"
            classNames={{ trigger: styles.filter }}
          />

          {userList && (
            <SingleSelect
              value={filter.authorUserId ?? ALL_FILTER_VALUE}
              onValueChange={(value) =>
                setFilter({ authorUserId: value === ALL_FILTER_VALUE ? undefined : value })
              }
              options={authorOptionList}
              ariaLabel="Filter by author"
              classNames={{ trigger: styles.filter }}
            />
          )}
        </div>
      </div>

      <Panel icon={LuListChecks} title="All Tours">
        <DataTable
          columns={columnList}
          data={tourList}
          getRowKey={(tour) => tour.id}
          onRowClick={(tour) => router.push(generateTourDetailPath(tour))}
          ariaLabel="Tours table"
          emptyMessage={hasNarrowingFilter ? 'No tours match the filters.' : 'No tours yet.'}
          isLoading={isPending}
          sortBy={param.sortBy}
          sortOrder={param.sortOrder}
          onSortChange={setSort}
        />
      </Panel>

      <Pagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        totalCount={meta.total}
        countLabel="tours"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
