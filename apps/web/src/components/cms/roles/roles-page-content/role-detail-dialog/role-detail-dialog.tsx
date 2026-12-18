'use client';

import type { PermissionGroupResponse, UserRoleResponse } from '@svntravel/contract';
import { expandPermissionCells } from '@svntravel/permission';
import type { ReactElement } from 'react';
import { FiEdit } from 'react-icons/fi';
import { LuEye, LuShieldCheck, LuTrash2 } from 'react-icons/lu';

import { PermissionTree } from '@/components/cms/roles/permission-tree/permission-tree';
import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { Dialog, DialogHeader } from '@/components/primitive/dialog/dialog';
import { Panel } from '@/components/primitive/panel/panel';

import styles from './role-detail-dialog.module.css';

interface RoleDetailDialogProps {
  userRole: UserRoleResponse;
  permissionGroupList: PermissionGroupResponse[];
  renderTrigger: () => ReactElement;
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function RoleDetailDialog({
  userRole,
  permissionGroupList,
  renderTrigger,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: RoleDetailDialogProps) {
  const grantedCellKeyList = expandPermissionCells(userRole.permissionCellList);
  const grantedCellKeySet = new Set(grantedCellKeyList);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      renderHeader={() => <DialogHeader icon={LuEye} title="Role details" />}
      renderTrigger={renderTrigger}
      size="lg"
      renderFooter={() => (
        <>
          {onDelete && (
            <Button
              onClick={onDelete}
              tone="danger"
              variant="solid"
              leftSection={<LuTrash2 aria-hidden />}
            >
              Delete
            </Button>
          )}
          {onEdit && (
            <Button
              onClick={onEdit}
              tone="brand"
              variant="solid"
              leftSection={<FiEdit aria-hidden />}
            >
              Edit
            </Button>
          )}
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </>
      )}
    >
      <div className={styles.body}>
        <div className={styles.identity}>
          <div className={styles.nameRow}>
            <p className={styles.name}>{userRole.name}</p>
            {userRole.isOwner && (
              <Badge tone="brand" variant="solid">
                Owner
              </Badge>
            )}
          </div>
          {userRole.description && <p className={styles.description}>{userRole.description}</p>}
        </div>

        <Panel icon={LuShieldCheck} title="Permissions" headingLevel={3}>
          <div className={styles.permissionTree}>
            <PermissionTree
              permissionGroupList={permissionGroupList}
              checkedCellKeySet={grantedCellKeySet}
            />
          </div>
        </Panel>
      </div>
    </Dialog>
  );
}
