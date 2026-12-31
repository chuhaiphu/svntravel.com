'use client';

import {
  ACTOR_KIND,
  USER_STATUS,
  type PaginatedResponse,
  type UserRoleResponse,
  type UserResponse,
  type UserStatus,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuPlus, LuUsers } from 'react-icons/lu';

import { Avatar } from '@/components/primitive/avatar/avatar';
import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Hint } from '@/components/primitive/hint/hint';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { ALL_FILTER_VALUE } from '@/constants/filter-constants';
import { UserStatusBadgeTone, UserStatusDisplay } from '@/constants/user-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatDate } from '@/utils/formatter/format-date';

import { UserFormDialog } from './user-form-dialog/user-form-dialog';
import styles from './users-page-content.module.css';

const STATUS_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All statuses' },
  ...Object.values(USER_STATUS).map((status) => ({
    value: status,
    label: UserStatusDisplay[status],
  })),
];

interface UsersPageContentProps {
  userPage: PaginatedResponse<UserResponse>;
  userRoleList: UserRoleResponse[] | null;
  filter: { userRoleId?: string; status?: UserStatus };
}

const generateUserDetailPath = (
  user: UserResponse,
  currentUserId: string | undefined,
): Route =>
  user.id === currentUserId ? ('/profile' as Route) : (`/users/${user.id}` as Route);

export function UsersPageContent({ userPage, userRoleList, filter }: UsersPageContentProps) {
  const router = useRouter();
  const { getActor, can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit, setFilter } =
    useCollectionParam();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const actor = getActor();
  const currentUserId = actor?.kind === ACTOR_KIND.USER ? actor.id : undefined;
  const canReadUserRole = can(PERMISSION_ACTION.READ, PERMISSION_RESOURCE.USER_ROLE);

  const roleOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All roles' },
    ...(userRoleList ?? []).map((role) => ({
      value: role.id,
      label: role.name,
    })),
  ];

  const columnList: DataTableColumn<UserResponse>[] = [
    {
      key: 'createdAt',
      header: 'Created',
      sortBy: 'createdAt',
      width: '8rem',
      renderCell: (user) => formatDate(user.createdAt),
    },
    {
      key: 'email',
      header: 'Email',
      sortBy: 'email',
      renderCell: (user) => (
        <div className={styles.user}>
          <Avatar
            src={user.avatarUrl}
            name={user.fullName ?? user.email}
            size="sm"
            classNames={{ root: styles.avatar }}
          />
          <Link href={generateUserDetailPath(user, currentUserId)} className={styles.name}>
            {user.email}
          </Link>
          {user.id === currentUserId && <Badge tone="neutral">You</Badge>}
        </div>
      ),
    },
    {
      key: 'fullName',
      header: 'Full name',
      sortBy: 'fullName',
      renderCell: (user) => user.fullName ?? <span className={styles.blank}>—</span>,
    },
    {
      key: 'role',
      header: 'Role',
      renderCell: (user) => user.userRole.name,
    },
    {
      key: 'status',
      header: 'Status',
      width: '10rem',
      renderCell: (user) => (
        <Badge tone={UserStatusBadgeTone[user.status]}>{UserStatusDisplay[user.status]}</Badge>
      ),
    },
  ];

  const { items: userList, meta } = userPage;
  const hasNarrowingFilter = Boolean(param.search || filter.userRoleId || filter.status);

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.actions}>
          {can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.USER) &&
            (userRoleList ? (
              <>
                <Button
                  tone="brand"
                  variant="solid"
                  leftSection={<LuPlus aria-hidden />}
                  onClick={() => setIsCreateOpen(true)}
                >
                  Add new
                </Button>
                <UserFormDialog
                  userRoleList={userRoleList}
                  open={isCreateOpen}
                  onOpenChange={setIsCreateOpen}
                />
              </>
            ) : (
              <>
                <Button disabled variant="muted">
                  Add new
                </Button>
                <Hint ariaLabel="Explain the Add new button">
                  {canReadUserRole
                    ? 'The role list could not be loaded.'
                    : 'You need permission to view roles to choose a role for a new user.'}
                </Hint>
              </>
            ))}
        </div>

        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by name or email"
            aria-label="Search users"
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          {userRoleList && (
            <SingleSelect
              value={filter.userRoleId ?? ALL_FILTER_VALUE}
              onValueChange={(value) =>
                setFilter({ userRoleId: value === ALL_FILTER_VALUE ? undefined : value })
              }
              options={roleOptionList}
              ariaLabel="Filter by role"
              classNames={{ trigger: styles.filter }}
            />
          )}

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

      <Panel icon={LuUsers} title="Users">
        <DataTable
          columns={columnList}
          data={userList}
          getRowKey={(user) => user.id}
          onRowClick={(user) => router.push(generateUserDetailPath(user, currentUserId))}
          ariaLabel="Users table"
          emptyMessage={hasNarrowingFilter ? 'No users match the filters.' : 'No users yet.'}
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
        countLabel="users"
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
