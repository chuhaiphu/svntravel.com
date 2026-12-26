'use client';

import type { ContactSubmissionResponse, PaginatedResponse } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useState } from 'react';
import { LuInbox, LuTrash2 } from 'react-icons/lu';

import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatDate } from '@/utils/formatter/format-date';

import { ContactDetailDialog } from './contact-detail-dialog/contact-detail-dialog';
import styles from './contacts-page-content.module.css';
import { DeleteContactDialog } from './delete-contact-dialog/delete-contact-dialog';

interface ContactsPageContentProps {
  contactSubmissionPage: PaginatedResponse<ContactSubmissionResponse>;
}

export function ContactsPageContent({ contactSubmissionPage }: ContactsPageContentProps) {
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit } = useCollectionParam();
  const [viewingContactSubmissionId, setViewingContactSubmissionId] = useState<string | null>(
    null,
  );
  const [deletingContactSubmissionId, setDeletingContactSubmissionId] = useState<string | null>(
    null,
  );

  const canDeleteContactSubmission = can(
    PERMISSION_ACTION.DELETE,
    PERMISSION_RESOURCE.CONTACT_SUBMISSION,
  );

  function handleDeleteContactSubmission(contactSubmissionId: string) {
    setViewingContactSubmissionId(null);
    setDeletingContactSubmissionId(contactSubmissionId);
  }

  const columnList: DataTableColumn<ContactSubmissionResponse>[] = [
    {
      key: 'customer',
      header: 'Customer',
      sortBy: 'name',
      renderCell: (contactSubmission) => (
        <div className={styles.customer}>
          <ContactDetailDialog
            contactSubmission={contactSubmission}
            open={viewingContactSubmissionId === contactSubmission.id}
            onOpenChange={(isOpen) =>
              setViewingContactSubmissionId(isOpen ? contactSubmission.id : null)
            }
            onDelete={
              canDeleteContactSubmission
                ? () => handleDeleteContactSubmission(contactSubmission.id)
                : undefined
            }
            renderTrigger={() => (
              <button
                type="button"
                className={styles.nameButton}
                aria-label={`View contact from ${contactSubmission.name}`}
              >
                {contactSubmission.name}
              </button>
            )}
          />
          <span className={styles.email}>{contactSubmission.email}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      width: '10rem',
      renderCell: (contactSubmission) => contactSubmission.phone,
    },
    {
      key: 'message',
      header: 'Message',
      renderCell: (contactSubmission) =>
        contactSubmission.message ? (
          <span className={styles.message}>{contactSubmission.message}</span>
        ) : (
          <span className={styles.blank}>—</span>
        ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      sortBy: 'createdAt',
      width: '8rem',
      renderCell: (contactSubmission) => formatDate(contactSubmission.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (contactSubmission) =>
        !canDeleteContactSubmission ? null : (
          <div className={styles.rowActions}>
            <DeleteContactDialog
              contactSubmission={contactSubmission}
              open={deletingContactSubmissionId === contactSubmission.id}
              onOpenChange={(isOpen) =>
                setDeletingContactSubmissionId(isOpen ? contactSubmission.id : null)
              }
              renderTrigger={() => (
                <Tooltip content="Delete">
                  <Button
                    tone="danger"
                    variant="ghost"
                    aria-label={`Delete contact from ${contactSubmission.name}`}
                    leftSection={<LuTrash2 aria-hidden />}
                  />
                </Tooltip>
              )}
            />
          </div>
        ),
    },
  ];

  const { items: contactSubmissionList, meta } = contactSubmissionPage;
  const hasNarrowingFilter = Boolean(param.search);

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by name, email or phone"
            aria-label="Search contacts"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />
        </div>
      </div>

      <Panel icon={LuInbox} title="Contacts">
        <DataTable
          columns={columnList}
          data={contactSubmissionList}
          getRowKey={(contactSubmission) => contactSubmission.id}
          onRowClick={(contactSubmission) =>
            setViewingContactSubmissionId(contactSubmission.id)
          }
          ariaLabel="Contacts table"
          emptyMessage={
            hasNarrowingFilter ? 'No contacts match the search.' : 'No contacts yet.'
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
        countLabel="contacts"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
