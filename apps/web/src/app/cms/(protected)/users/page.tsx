import { USER_STATUS, type UserStatus } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { getUsersApiPrivate } from '@/apis/user-apis';
import { getUserRolesApiPrivate } from '@/apis/user-role-apis';
import { AppContentSkeleton } from '@/components/cms/_shared/app-content-skeleton/app-content-skeleton';
import { UsersPageContent } from '@/components/cms/users/users-page-content/users-page-content';
import { generateApiError } from '@/utils/generator/generate-api-error';
import { parseSortOrder } from '@/utils/parser/parse-sort-order';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

const SORTABLE_FIELD_LIST = ['email', 'createdAt', 'fullName'] as const;

const USER_STATUS_LIST = Object.values(USER_STATUS);

type UserSortField = (typeof SORTABLE_FIELD_LIST)[number];

interface UserListParam {
  page?: string;
  limit?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  userRoleId?: string;
  status?: string;
}

interface CmsUsersPageProps {
  searchParams: Promise<UserListParam>;
}

export default function CmsUsersPage({ searchParams }: CmsUsersPageProps) {
  return (
    <Suspense fallback={<AppContentSkeleton layout="table" />}>
      <UsersSection searchParams={searchParams} />
    </Suspense>
  );
}

async function UsersSection({ searchParams }: CmsUsersPageProps) {
  const currentActorResponse = await getCurrentActorApiPrivate();
  if (!currentActorResponse.data) throw generateApiError(currentActorResponse);

  const canReadUser = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER,
  );
  if (!canReadUser) redirect('/');

  const param = await searchParams;
  const userRoleId = param.userRoleId;
  const status = parseStatus(param.status);

  const canReadUserRole = isPermissionGranted(
    currentActorResponse.data.ability.permissions,
    PERMISSION_ACTION.READ,
    PERMISSION_RESOURCE.USER_ROLE,
  );

  const [userPageResponse, roleResponse] = await Promise.all([
    getUsersApiPrivate({
      page: Number(param.page) || undefined,
      limit: Number(param.limit) || undefined,
      search: param.search,
      sortBy: parseSortBy(param.sortBy),
      sortOrder: parseSortOrder(param.sortOrder),
      userRoleId,
      status,
    }),
    canReadUserRole ? getUserRolesApiPrivate() : undefined,
  ]);
  if (!userPageResponse.data) throw generateApiError(userPageResponse);

  return (
    <UsersPageContent
      userPage={userPageResponse.data}
      userRoleList={roleResponse?.data ?? null}
      filter={{ userRoleId, status }}
    />
  );
}

function parseSortBy(value?: string): UserSortField | undefined {
  return SORTABLE_FIELD_LIST.find((field) => field === value);
}

function parseStatus(value?: string): UserStatus | undefined {
  return USER_STATUS_LIST.find((status) => status === value);
}
