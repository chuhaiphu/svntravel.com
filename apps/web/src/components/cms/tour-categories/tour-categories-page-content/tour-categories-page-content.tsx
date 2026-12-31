'use client';

import type { TourCategoryResponse, UpdateTourCategoryRequest } from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';
import { useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import { updateTourCategoryActionPrivate } from '@/actions/tour-category-actions';
import { Button } from '@/components/primitive/button/button';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';
import { generateTreeList } from '@/utils/generator/generate-tree-list';

import { DeleteTourCategoryDialog } from './delete-tour-category-dialog/delete-tour-category-dialog';
import styles from './tour-categories-page-content.module.css';
import {
  TOUR_CATEGORY_DETAIL_FORM_ID,
  TourCategoryDetailPane,
} from './tour-category-detail-pane/tour-category-detail-pane';
import { TourCategoryFormDialog } from './tour-category-form-dialog/tour-category-form-dialog';
import { TourCategoryTreeItem } from './tour-category-tree-item/tour-category-tree-item';

interface TourCategoriesPageContentProps {
  tourCategoryList: TourCategoryResponse[];
}

export function TourCategoriesPageContent({
  tourCategoryList,
}: TourCategoriesPageContentProps) {
  const searchParams = useSearchParams();
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<{
    tourCategoryId: string;
    message: string;
  } | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const flatTourCategoryList = generateFlatTreeList(generateTreeList(tourCategoryList));
  const selectedTourCategoryId = searchParams.get('id');
  const selectedTourCategory = flatTourCategoryList.find(
    (tourCategory) => tourCategory.id === selectedTourCategoryId,
  );

  // The API returns every category with its full details,
  // and the browser already holds that data in `tourCategoryList`.
  // The browser finds the selected category by its `id` in that data,
  // so it does not need to ask the server for the category again.
  // `window.history.pushState` skips that unnecessary request.
  // It only changes the `id` in the URL,
  // and the screen shows the details of the category at once.
  function handleSelect(tourCategoryId: string) {
    if (tourCategoryId === selectedTourCategoryId) return;

    window.history.pushState(null, '', `?id=${tourCategoryId}`);
  }

  function handleSubmit(
    tourCategoryId: string,
    input: UpdateTourCategoryRequest,
    onSuccess: () => void,
  ) {
    setFormError(null);

    startTransition(async () => {
      const response = await updateTourCategoryActionPrivate(tourCategoryId, input);

      if (!response.success) {
        startTransition(() => setFormError({ tourCategoryId, message: response.error }));
        return;
      }

      startTransition(onSuccess);
      showToast({ variant: 'success', description: 'Tour category saved.' });
    });
  }

  const canCreateTour = can(PERMISSION_ACTION.CREATE, PERMISSION_RESOURCE.TOUR);
  const canUpdateTour = can(PERMISSION_ACTION.UPDATE, PERMISSION_RESOURCE.TOUR);
  const canDeleteTour = can(PERMISSION_ACTION.DELETE, PERMISSION_RESOURCE.TOUR);
  const hasActions =
    canCreateTour || Boolean(selectedTourCategory && (canUpdateTour || canDeleteTour));
  const selectedFormError =
    formError && formError.tourCategoryId === selectedTourCategory?.id
      ? formError.message
      : null;

  return (
    <div className={styles.page}>
      {hasActions && (
        <div className={styles.actions}>
          {canCreateTour && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsCreateOpen(true)}
              >
                Add new
              </Button>
              <TourCategoryFormDialog
                flatTourCategoryList={flatTourCategoryList}
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
              />
            </>
          )}

          <div className={styles.group}>
            {selectedTourCategory && canDeleteTour && (
              <>
                <Button
                  tone="danger"
                  variant="solid"
                  leftSection={<LuTrash2 aria-hidden />}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Delete
                </Button>
                <DeleteTourCategoryDialog
                  tourCategory={selectedTourCategory}
                  open={isDeleteOpen}
                  onOpenChange={setIsDeleteOpen}
                />
              </>
            )}

            {selectedTourCategory && canUpdateTour && (
              <Button
                type="submit"
                form={TOUR_CATEGORY_DETAIL_FORM_ID}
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
        <nav className={styles.panel} aria-label="Tour categories">
          {flatTourCategoryList.length === 0 ? (
            <p className={styles.empty}>No tour categories yet.</p>
          ) : (
            <ul className={styles.list}>
              {flatTourCategoryList.map((tourCategory) => (
                <TourCategoryTreeItem
                  key={tourCategory.id}
                  tourCategory={tourCategory}
                  isSelected={tourCategory.id === selectedTourCategory?.id}
                  onSelect={handleSelect}
                />
              ))}
            </ul>
          )}
        </nav>

        <div className={styles.detail}>
          {selectedTourCategory ? (
            <TourCategoryDetailPane
              key={selectedTourCategory.id}
              tourCategory={selectedTourCategory}
              flatTourCategoryList={flatTourCategoryList}
              formError={selectedFormError}
              onSubmit={(input, onSuccess) =>
                handleSubmit(selectedTourCategory.id, input, onSuccess)
              }
            />
          ) : (
            <p className={styles.placeholder}>Select a tour category to edit it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
