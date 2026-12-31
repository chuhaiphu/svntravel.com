'use client';

import type { MenuTreeResponse, UpdateMenuRequest } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import { updateMenuActionPrivate } from '@/actions/menu-actions';
import { Button } from '@/components/primitive/button/button';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';

import { DeleteMenuDialog } from './delete-menu-dialog/delete-menu-dialog';
import { MENU_DETAIL_FORM_ID, MenuDetailPane } from './menu-detail-pane/menu-detail-pane';
import { MenuFormDialog } from './menu-form-dialog/menu-form-dialog';
import { MenuTreeItem } from './menu-tree-item/menu-tree-item';
import styles from './menus-page-content.module.css';

interface MenusPageContentProps {
  menuTreeList: MenuTreeResponse[];
}

export function MenusPageContent({ menuTreeList }: MenusPageContentProps) {
  const searchParams = useSearchParams();
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<{ menuId: string; message: string } | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const flatMenuList = generateFlatTreeList(menuTreeList);
  const selectedMenuId = searchParams.get('id');
  const selectedMenu = flatMenuList.find((menu) => menu.id === selectedMenuId);

  // The API returns the whole menu tree with the full details of every item,
  // and the browser already holds that data in `menuTreeList`.
  // The browser finds the selected item by its `id` in that data,
  // so it does not need to ask the server for the item again.
  // `window.history.pushState` skips that unnecessary request.
  // It only changes the `id` in the URL,
  // and the screen shows the details of the item at once.
  function handleSelect(menuId: string) {
    if (menuId === selectedMenuId) return;

    window.history.pushState(null, '', `?id=${menuId}`);
  }

  function handleSubmit(menuId: string, input: UpdateMenuRequest, onSuccess: () => void) {
    setFormError(null);

    startTransition(async () => {
      const response = await updateMenuActionPrivate(menuId, input);

      if (!response.success) {
        startTransition(() => setFormError({ menuId, message: response.error }));
        return;
      }

      startTransition(onSuccess);
      showToast({ variant: 'success', description: 'Menu item saved.' });
    });
  }

  const canCreateMenu = can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.MENU);
  const canUpdateMenu = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.MENU);
  const canDeleteMenu = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.MENU);
  const hasActions = canCreateMenu || Boolean(selectedMenu && (canUpdateMenu || canDeleteMenu));
  const selectedFormError =
    formError && formError.menuId === selectedMenu?.id ? formError.message : null;

  return (
    <div className={styles.page}>
      {hasActions && (
        <div className={styles.actions}>
          {canCreateMenu && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsCreateOpen(true)}
              >
                Add new
              </Button>
              <MenuFormDialog
                flatMenuList={flatMenuList}
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
              />
            </>
          )}

          <div className={styles.group}>
            {selectedMenu && canDeleteMenu && (
              <>
                <Button
                  tone="danger"
                  variant="solid"
                  leftSection={<LuTrash2 aria-hidden />}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Delete
                </Button>
                <DeleteMenuDialog
                  menu={selectedMenu}
                  open={isDeleteOpen}
                  onOpenChange={setIsDeleteOpen}
                />
              </>
            )}

            {selectedMenu && canUpdateMenu && (
              <Button
                type="submit"
                form={MENU_DETAIL_FORM_ID}
                isLoading={isPending}
                tone="brand"
                variant="solid"
                leftSection={<LuSave aria-hidden />}
              >
                {isPending ? 'Saving…' : 'Save'}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className={styles.sections} inert={isPending}>
        <nav className={styles.panel} aria-label="Menu items">
          {flatMenuList.length === 0 ? (
            <p className={styles.empty}>No menu items yet.</p>
          ) : (
            <ul className={styles.list}>
              {flatMenuList.map((menu) => (
                <MenuTreeItem
                  key={menu.id}
                  menu={menu}
                  isSelected={menu.id === selectedMenu?.id}
                  onSelect={handleSelect}
                />
              ))}
            </ul>
          )}
        </nav>

        <div className={styles.detail}>
          {selectedMenu ? (
            <MenuDetailPane
              key={selectedMenu.id}
              menu={selectedMenu}
              flatMenuList={flatMenuList}
              formError={selectedFormError}
              onSubmit={(input, onSuccess) => handleSubmit(selectedMenu.id, input, onSuccess)}
            />
          ) : (
            <p className={styles.placeholder}>Select a menu item to edit it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
