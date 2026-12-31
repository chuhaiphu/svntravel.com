'use client';

import type { PermissionGroupResponse, UserRoleResponse } from '@svntravel/contract';
import { useState } from 'react';
import { FiEdit } from 'react-icons/fi';
import { LuPlus, LuShieldCheck, LuTrash2 } from 'react-icons/lu';

import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Panel } from '@/components/primitive/panel/panel';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { hasFullAccess } from '@/utils/predicate/has-full-access';

import { DeleteRoleDialog } from './delete-role-dialog/delete-role-dialog';
import { RoleDetailDialog } from './role-detail-dialog/role-detail-dialog';
import { RoleFormDialog } from './role-form-dialog/role-form-dialog';
import styles from './roles-page-content.module.css';

interface RolesPageContentProps {
  userRoleList: UserRoleResponse[];
  permissionGroupList: PermissionGroupResponse[];
}

const generateSortedUserRoleList = (userRoleList: UserRoleResponse[]): UserRoleResponse[] =>
  [...userRoleList].sort((left, right) => {
    if (left.isOwner !== right.isOwner) return left.isOwner ? -1 : 1;
    return left.name.localeCompare(right.name, 'vi');
  });

export function RolesPageContent({ userRoleList, permissionGroupList }: RolesPageContentProps) {
  const { getActor } = useCurrentActorContext();
  const [viewingUserRoleId, setViewingUserRoleId] = useState<string | null>(null);
  const [editingUserRoleId, setEditingUserRoleId] = useState<string | null>(null);
  const [deletingUserRoleId, setDeletingUserRoleId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const actor = getActor();
  const hasActorFullAccess = hasFullAccess(actor);

  function handleEditUserRole(userRoleId: string) {
    setViewingUserRoleId(null);
    setEditingUserRoleId(userRoleId);
  }

  function handleDeleteUserRole(userRoleId: string) {
    setViewingUserRoleId(null);
    setDeletingUserRoleId(userRoleId);
  }

  const columnList: DataTableColumn<UserRoleResponse>[] = [
    {
      key: 'name',
      header: 'Role',
      renderCell: (userRole) => (
        <div className={styles.nameCell}>
          <button
            type="button"
            className={styles.nameButton}
            aria-label={`View ${userRole.name}`}
            onClick={() => setViewingUserRoleId(userRole.id)}
          >
            {userRole.name}
          </button>
          <RoleDetailDialog
            userRole={userRole}
            permissionGroupList={permissionGroupList}
            open={viewingUserRoleId === userRole.id}
            onOpenChange={() => setViewingUserRoleId(null)}
            onEdit={hasActorFullAccess ? () => handleEditUserRole(userRole.id) : undefined}
            onDelete={hasActorFullAccess ? () => handleDeleteUserRole(userRole.id) : undefined}
          />
          {userRole.isOwner && (
            <Badge tone="brand" variant="solid">
              Owner
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      renderCell: (userRole) => userRole.description ?? <span className={styles.blank}>—</span>,
    },
    {
      key: 'userCount',
      header: 'Users',
      xAlign: 'end',
      renderCell: (userRole) => userRole.meta.userCount,
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (userRole) => {
        if (!hasActorFullAccess) return null;

        return (
          <div className={styles.rowActions}>
            <Tooltip content="Edit">
              <Button
                tone="brand"
                variant="ghost"
                aria-label={`Edit ${userRole.name}`}
                leftSection={<FiEdit aria-hidden />}
                onClick={() => setEditingUserRoleId(userRole.id)}
              />
            </Tooltip>
            <RoleFormDialog
              userRole={userRole}
              open={editingUserRoleId === userRole.id}
              onOpenChange={() => setEditingUserRoleId(null)}
              permissionGroupList={permissionGroupList}
            />

            <Tooltip content="Delete">
              <Button
                tone="danger"
                variant="ghost"
                aria-label={`Delete ${userRole.name}`}
                leftSection={<LuTrash2 aria-hidden />}
                onClick={() => setDeletingUserRoleId(userRole.id)}
              />
            </Tooltip>
            <DeleteRoleDialog
              userRole={userRole}
              open={deletingUserRoleId === userRole.id}
              onOpenChange={() => setDeletingUserRoleId(null)}
            />
          </div>
        );
      },
    },
  ];

  return (
    <div className={styles.sections}>
      {hasActorFullAccess && (
        <div className={styles.actions}>
          <Button
            tone="brand"
            variant="solid"
            leftSection={<LuPlus aria-hidden />}
            onClick={() => setIsCreateOpen(true)}
          >
            Add new
          </Button>
          <RoleFormDialog
            permissionGroupList={permissionGroupList}
            open={isCreateOpen}
            onOpenChange={setIsCreateOpen}
          />
        </div>
      )}

      <Panel icon={LuShieldCheck} title="Roles">
        <DataTable
          columns={columnList}
          data={generateSortedUserRoleList(userRoleList)}
          getRowKey={(userRole) => userRole.id}
          onRowClick={(userRole) => setViewingUserRoleId(userRole.id)}
          ariaLabel="Roles table"
          emptyMessage="No roles yet."
        />
      </Panel>
    </div>
  );
}
