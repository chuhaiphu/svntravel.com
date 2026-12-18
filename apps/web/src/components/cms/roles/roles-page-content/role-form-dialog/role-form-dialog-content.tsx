'use client';

import {
  ACTOR_KIND,
  createUserRoleSchema,
  trimToNull,
  type CreateUserRoleRequest,
  type PermissionGroupResponse,
  type UserRoleResponse,
} from '@svntravel/contract';
import { expandPermissionCells, generatePermissionCellKey } from '@svntravel/permission';
import { useId, useState, type SubmitEvent } from 'react';

import { PermissionTree } from '@/components/cms/roles/permission-tree/permission-tree';
import { Hint } from '@/components/primitive/hint/hint';
import { Switch } from '@/components/primitive/switch/switch';
import { TextInput } from '@/components/primitive/text-input/text-input';
import { Textarea } from '@/components/primitive/textarea/textarea';
import { useForm, type FieldErrors, type FormValidator } from '@/hooks/use-form';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';

import styles from './role-form-dialog-content.module.css';

export const ROLE_FORM_ID = 'role-form';

type RoleFieldName = 'name' | 'description';

type RoleFieldValues = Record<RoleFieldName, string>;

interface RoleFormDialogContentProps {
  userRole?: UserRoleResponse;
  permissionGroupList: PermissionGroupResponse[];
  formError: string | null;
  onSubmit: (values: CreateUserRoleRequest) => void;
}

export function RoleFormDialogContent({
  userRole,
  permissionGroupList,
  formError,
  onSubmit,
}: RoleFormDialogContentProps) {
  const { getActor } = useCurrentActorContext();
  const ownerSwitchId = useId();
  const [isOwner, setIsOwner] = useState(userRole?.isOwner ?? false);
  const [checkedCellKeySet, setCheckedCellKeySet] = useState<Set<string>>(() => {
    const grantedCellKeyList = expandPermissionCells(userRole?.permissionCellList ?? []);
    return new Set(grantedCellKeyList);
  });

  const actor = getActor();
  const isOwnRole = actor?.kind === ACTOR_KIND.USER && actor.userRole.id === userRole?.id;
  const permissionList = permissionGroupList.flatMap(
    (permissionGroup) => permissionGroup.permissionList,
  );
  const allCellKeyList = permissionList.map(generatePermissionCellKey);
  const allCellKeySet = new Set(allCellKeyList);

  const validateRoleFields: FormValidator<
    RoleFieldValues,
    RoleFieldName,
    CreateUserRoleRequest
  > = (values) => {
    const checkedPermissionList = permissionList.filter((permission) => {
      const cellKey = generatePermissionCellKey(permission);
      return checkedCellKeySet.has(cellKey);
    });
    const permissionCellList = checkedPermissionList.map((permission) => ({
      action: permission.action,
      resource: permission.resource,
    }));

    const result = createUserRoleSchema.safeParse({
      name: values.name,
      description: trimToNull(values.description),
      isOwner,
      permissionCellList: isOwner ? [] : permissionCellList,
    });
    if (result.success) return { success: true, data: result.data };

    const nextFieldErrors: FieldErrors<RoleFieldName> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as RoleFieldName;
      if (field && !nextFieldErrors[field]) nextFieldErrors[field] = issue.message;
    }
    return { success: false, fieldErrors: nextFieldErrors };
  };

  const { fieldValues, fieldErrors, setFieldValue, validateAll } = useForm(
    { name: userRole?.name ?? '', description: userRole?.description ?? '' },
    validateRoleFields,
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = validateAll();
    if (values) onSubmit(values);
  }

  const fieldClassNames = {
    wrapper: styles.field,
    label: styles.label,
    input: styles.input,
    error: styles.error,
  };

  return (
    <form id={ROLE_FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextInput
        label="Name"
        name="name"
        value={fieldValues.name}
        onChange={(event) => setFieldValue('name', event.target.value)}
        error={fieldErrors.name}
        required
        classNames={fieldClassNames}
      />

      <Textarea
        label="Description"
        name="description"
        rows={2}
        value={fieldValues.description}
        onChange={(event) => setFieldValue('description', event.target.value)}
        error={fieldErrors.description}
        classNames={{ ...fieldClassNames, input: styles.textarea }}
      />

      <div className={styles.switchField}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={ownerSwitchId}>
            Owner
          </label>
          <Hint ariaLabel="Explain the Owner switch">
            <p>
              An owner role holds every permission, including permissions added later. Only an
              owner manages roles and other owners.
            </p>
            {isOwnRole && (
              <p className={styles.lock}>You cannot turn off Owner on your own role.</p>
            )}
          </Hint>
        </div>
        <Switch
          id={ownerSwitchId}
          checked={isOwner}
          onCheckedChange={setIsOwner}
          ariaLabel="Owner"
          disabled={isOwnRole}
        />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>Permissions</span>
        <PermissionTree
          permissionGroupList={permissionGroupList}
          checkedCellKeySet={isOwner ? allCellKeySet : checkedCellKeySet}
          onCheckedCellKeySetChange={isOwner ? undefined : setCheckedCellKeySet}
        />
      </div>

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
