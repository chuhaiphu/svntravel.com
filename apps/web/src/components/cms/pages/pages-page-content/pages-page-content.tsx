'use client';

import type {
  PageResponse,
  PageType,
  PaginatedResponse,
  UserResponse,
  Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuFileText, LuPlus, LuTrash2 } from 'react-icons/lu';

import { DeletePageDialog } from '@/components/cms/pages/delete-page-dialog/delete-page-dialog';
import { PageFormDialog } from '@/components/cms/pages/page-form-dialog/page-form-dialog';
import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { ALL_FILTER_VALUE } from '@/constants/filter-constants';
import { PageTypeDisplay, PageTypeOptions } from '@/constants/page-constants';
import {
  VisibilityBadgeTone,
  VisibilityDisplay,
  VisibilityOptions,
} from '@/constants/visibility-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatDate } from '@/utils/formatter/format-date';

import styles from './pages-page-content.module.css';

const PAGE_TYPE_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All types' },
  ...PageTypeOptions,
];

const VISIBILITY_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All statuses' },
  ...VisibilityOptions,
];

interface PagesPageContentProps {
  pagePage: PaginatedResponse<PageResponse>;
  userList: UserResponse[] | null;
  filter: { type?: PageType; authorUserId?: string; visibility?: Visibility };
}

const generatePageDetailPath = (page: PageResponse): Route => `/pages/${page.id}` as Route;

export function PagesPageContent({ pagePage, userList, filter }: PagesPageContentProps) {
  const router = useRouter();
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit, setFilter } =
    useCollectionParam();
  const [deletingPageId, setDeletingPageId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const canDeletePage = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.PAGE);

  const authorOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All authors' },
    ...(userList ?? []).map((user) => ({ value: user.id, label: user.fullName ?? user.email })),
  ];

  const columnList: DataTableColumn<PageResponse>[] = [
    {
      key: 'updatedAt',
      header: 'Updated',
      sortBy: 'updatedAt',
      width: '8rem',
      renderCell: (page) => formatDate(page.updatedAt),
    },
    {
      key: 'title',
      header: 'Title',
      sortBy: 'title',
      renderCell: (page) => (
        <Link href={generatePageDetailPath(page)} className={styles.name}>
          {page.title}
        </Link>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      width: '8rem',
      renderCell: (page) => PageTypeDisplay[page.type],
    },
    {
      key: 'status',
      header: 'Status',
      width: '8rem',
      renderCell: (page) => (
        <Badge tone={VisibilityBadgeTone[page.visibility]}>
          {VisibilityDisplay[page.visibility]}
        </Badge>
      ),
    },
    {
      key: 'author',
      header: 'Author',
      renderCell: (page) =>
        page.author?.fullName ?? page.author?.email ?? <span className={styles.blank}>—</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (page) =>
        !canDeletePage ? null : (
          <div className={styles.rowActions}>
            <Tooltip content="Delete">
              <Button
                tone="danger"
                variant="ghost"
                aria-label={`Delete ${page.title}`}
                leftSection={<LuTrash2 aria-hidden />}
                onClick={() => setDeletingPageId(page.id)}
              />
            </Tooltip>
            <DeletePageDialog
              page={page}
              open={deletingPageId === page.id}
              onOpenChange={() => setDeletingPageId(null)}
            />
          </div>
        ),
    },
  ];

  const { items: pageList, meta } = pagePage;
  const hasNarrowingFilter = Boolean(
    param.search || filter.type || filter.authorUserId || filter.visibility,
  );

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.actions}>
          {can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.PAGE) && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsCreateOpen(true)}
              >
                Add new
              </Button>
              <PageFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
            </>
          )}
        </div>

        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by title"
            aria-label="Search pages"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          <SingleSelect
            value={filter.type ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              setFilter({ type: value === ALL_FILTER_VALUE ? undefined : value })
            }
            options={PAGE_TYPE_OPTION_LIST}
            ariaLabel="Filter by type"
            classNames={{ trigger: styles.filter }}
          />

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

      <Panel icon={LuFileText} title="Pages">
        <DataTable
          columns={columnList}
          data={pageList}
          getRowKey={(page) => page.id}
          onRowClick={(page) => router.push(generatePageDetailPath(page))}
          ariaLabel="Pages table"
          emptyMessage={hasNarrowingFilter ? 'No pages match the filters.' : 'No pages yet.'}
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
        countLabel="pages"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
