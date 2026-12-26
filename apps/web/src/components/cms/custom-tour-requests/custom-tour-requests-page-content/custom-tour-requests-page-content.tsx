'use client';

import type {
  CustomTourRequestResponse,
  CustomTourRequestStatus,
  PaginatedResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState } from 'react';
import { LuRoute, LuTrash2 } from 'react-icons/lu';

import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import {
  CustomTourRequestStatusBadgeTone,
  CustomTourRequestStatusDisplay,
  CustomTourRequestStatusOptions,
} from '@/constants/custom-tour-request-constants';
import { ALL_FILTER_VALUE } from '@/constants/filter-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatDate } from '@/utils/formatter/format-date';
import { formatTravelDates } from '@/utils/formatter/format-travel-dates';
import { formatTravelerCount } from '@/utils/formatter/format-traveler-count';

import { CustomTourRequestDetailDialog } from './custom-tour-request-detail-dialog/custom-tour-request-detail-dialog';
import { CustomTourRequestFormDialog } from './custom-tour-request-form-dialog/custom-tour-request-form-dialog';
import styles from './custom-tour-requests-page-content.module.css';
import { DeleteCustomTourRequestDialog } from './delete-custom-tour-request-dialog/delete-custom-tour-request-dialog';

const STATUS_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All statuses' },
  ...CustomTourRequestStatusOptions,
];

interface CustomTourRequestsPageContentProps {
  customTourRequestPage: PaginatedResponse<CustomTourRequestResponse>;
  filter: { status?: CustomTourRequestStatus };
}

export function CustomTourRequestsPageContent({
  customTourRequestPage,
  filter,
}: CustomTourRequestsPageContentProps) {
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit, setFilter } =
    useCollectionParam();
  const [viewingCustomTourRequestId, setViewingCustomTourRequestId] = useState<string | null>(
    null,
  );
  const [editingCustomTourRequestId, setEditingCustomTourRequestId] = useState<string | null>(
    null,
  );
  const [deletingCustomTourRequestId, setDeletingCustomTourRequestId] = useState<string | null>(
    null,
  );

  const canUpdateCustomTourRequest = can(
    PERMISSION_ACTION.UPDATE,
    PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
  );
  const canDeleteCustomTourRequest = can(
    PERMISSION_ACTION.DELETE,
    PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
  );

  function handleEditCustomTourRequest(customTourRequestId: string) {
    setViewingCustomTourRequestId(null);
    setEditingCustomTourRequestId(customTourRequestId);
  }

  function handleDeleteCustomTourRequest(customTourRequestId: string) {
    setViewingCustomTourRequestId(null);
    setDeletingCustomTourRequestId(customTourRequestId);
  }

  const columnList: DataTableColumn<CustomTourRequestResponse>[] = [
    {
      key: 'customer',
      header: 'Customer',
      sortBy: 'customerName',
      renderCell: (customTourRequest) => (
        <div className={styles.customer}>
          <CustomTourRequestDetailDialog
            customTourRequest={customTourRequest}
            open={viewingCustomTourRequestId === customTourRequest.id}
            onOpenChange={(isOpen) =>
              setViewingCustomTourRequestId(isOpen ? customTourRequest.id : null)
            }
            onEdit={
              canUpdateCustomTourRequest
                ? () => handleEditCustomTourRequest(customTourRequest.id)
                : undefined
            }
            onDelete={
              canDeleteCustomTourRequest
                ? () => handleDeleteCustomTourRequest(customTourRequest.id)
                : undefined
            }
            renderTrigger={() => (
              <button
                type="button"
                className={styles.nameButton}
                aria-label={`View custom tour request from ${customTourRequest.customerName}`}
              >
                {customTourRequest.customerName}
              </button>
            )}
          />
          <span className={styles.email}>{customTourRequest.customerEmail}</span>
        </div>
      ),
    },
    {
      key: 'travelDates',
      header: 'Travel dates',
      sortBy: 'departureDate',
      renderCell: (customTourRequest) => formatTravelDates(customTourRequest),
    },
    {
      key: 'travelers',
      header: 'Travelers',
      width: '10rem',
      renderCell: (customTourRequest) => formatTravelerCount(customTourRequest),
    },
    {
      key: 'status',
      header: 'Status',
      width: '8rem',
      renderCell: (customTourRequest) => (
        <Badge tone={CustomTourRequestStatusBadgeTone[customTourRequest.status]}>
          {CustomTourRequestStatusDisplay[customTourRequest.status]}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      sortBy: 'createdAt',
      width: '8rem',
      renderCell: (customTourRequest) => formatDate(customTourRequest.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (customTourRequest) => (
        <div className={styles.rowActions}>
          {canUpdateCustomTourRequest && (
            <CustomTourRequestFormDialog
              customTourRequest={customTourRequest}
              open={editingCustomTourRequestId === customTourRequest.id}
              onOpenChange={(isOpen) =>
                setEditingCustomTourRequestId(isOpen ? customTourRequest.id : null)
              }
            />
          )}

          {canDeleteCustomTourRequest && (
            <DeleteCustomTourRequestDialog
              customTourRequest={customTourRequest}
              open={deletingCustomTourRequestId === customTourRequest.id}
              onOpenChange={(isOpen) =>
                setDeletingCustomTourRequestId(isOpen ? customTourRequest.id : null)
              }
              renderTrigger={() => (
                <Tooltip content="Delete">
                  <Button
                    tone="danger"
                    variant="ghost"
                    aria-label={`Delete custom tour request from ${customTourRequest.customerName}`}
                    leftSection={<LuTrash2 aria-hidden />}
                  />
                </Tooltip>
              )}
            />
          )}
        </div>
      ),
    },
  ];

  const { items: customTourRequestList, meta } = customTourRequestPage;
  const hasNarrowingFilter = Boolean(param.search || filter.status);

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by name, email or phone"
            aria-label="Search custom tour requests"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          <SingleSelect
            value={filter.status ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              setFilter({ status: value === ALL_FILTER_VALUE ? undefined : value })
            }
            options={STATUS_OPTION_LIST}
            ariaLabel="Filter by status"
            classNames={{ trigger: styles.filter }}
          />
        </div>
      </div>

      <Panel icon={LuRoute} title="Custom Tour Requests">
        <DataTable
          columns={columnList}
          data={customTourRequestList}
          getRowKey={(customTourRequest) => customTourRequest.id}
          onRowClick={(customTourRequest) =>
            setViewingCustomTourRequestId(customTourRequest.id)
          }
          ariaLabel="Custom tour requests table"
          emptyMessage={
            hasNarrowingFilter
              ? 'No custom tour requests match the filters.'
              : 'No custom tour requests yet.'
          }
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
        countLabel="custom tour requests"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
