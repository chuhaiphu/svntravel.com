'use client';

import type {
  ArticleCategoryResponse,
  ArticleKind,
  UpdateArticleCategoryRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION } from '@svntravel/permission';
import { useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';

import { updateArticleCategoryActionPrivate } from '@/actions/article-category-actions';
import { Button } from '@/components/primitive/button/button';
import {
  ArticleKindDisplay,
  PERMISSION_RESOURCE_BY_ARTICLE_KIND,
} from '@/constants/article-constants';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { useToastContext } from '@/providers/toast-provider';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';
import { generateTreeList } from '@/utils/generator/generate-tree-list';

import styles from './article-categories-page-content.module.css';
import {
  ARTICLE_CATEGORY_DETAIL_FORM_ID,
  ArticleCategoryDetailPane,
} from './article-category-detail-pane/article-category-detail-pane';
import { ArticleCategoryFormDialog } from './article-category-form-dialog/article-category-form-dialog';
import { ArticleCategoryTreeItem } from './article-category-tree-item/article-category-tree-item';
import { DeleteArticleCategoryDialog } from './delete-article-category-dialog/delete-article-category-dialog';

interface ArticleCategoriesPageContentProps {
  kind: ArticleKind;
  articleCategoryList: ArticleCategoryResponse[];
}

export function ArticleCategoriesPageContent({
  kind,
  articleCategoryList,
}: ArticleCategoriesPageContentProps) {
  const searchParams = useSearchParams();
  const { can } = useCurrentActorContext();
  const { showToast } = useToastContext();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<{
    articleCategoryId: string;
    message: string;
  } | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const kindLabel = ArticleKindDisplay[kind];
  const kindLower = kindLabel.toLowerCase();

  const flatArticleCategoryList = generateFlatTreeList(generateTreeList(articleCategoryList));
  const selectedArticleCategoryId = searchParams.get('id');
  const selectedArticleCategory = flatArticleCategoryList.find(
    (articleCategory) => articleCategory.id === selectedArticleCategoryId,
  );

  // The API returns every category with its full details,
  // and the browser already holds that data in `articleCategoryList`.
  // The browser finds the selected category by its `id` in that data,
  // so it does not need to ask the server for the category again.
  // `window.history.pushState` skips that unnecessary request.
  // It only changes the `id` in the URL,
  // and the screen shows the details of the category at once.
  function handleSelect(articleCategoryId: string) {
    if (articleCategoryId === selectedArticleCategoryId) return;

    window.history.pushState(null, '', `?id=${articleCategoryId}`);
  }

  function handleSubmit(
    articleCategoryId: string,
    input: UpdateArticleCategoryRequest,
    onSuccess: () => void,
  ) {
    setFormError(null);

    startTransition(async () => {
      const response = await updateArticleCategoryActionPrivate(articleCategoryId, input);

      if (!response.success) {
        startTransition(() => setFormError({ articleCategoryId, message: response.error }));
        return;
      }

      startTransition(onSuccess);
      showToast({ variant: 'success', description: `${kindLabel} category saved.` });
    });
  }

  const permissionResource = PERMISSION_RESOURCE_BY_ARTICLE_KIND[kind];
  const canCreateArticle = can(PERMISSION_ACTION.CREATE, permissionResource);
  const canUpdateArticle = can(PERMISSION_ACTION.UPDATE, permissionResource);
  const canDeleteArticle = can(PERMISSION_ACTION.DELETE, permissionResource);
  const hasActions =
    canCreateArticle ||
    Boolean(selectedArticleCategory && (canUpdateArticle || canDeleteArticle));
  const selectedFormError =
    formError && formError.articleCategoryId === selectedArticleCategory?.id
      ? formError.message
      : null;

  return (
    <div className={styles.page}>
      {hasActions && (
        <div className={styles.actions}>
          {canCreateArticle && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsCreateOpen(true)}
              >
                Add new
              </Button>
              <ArticleCategoryFormDialog
                kind={kind}
                flatArticleCategoryList={flatArticleCategoryList}
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
              />
            </>
          )}

          <div className={styles.group}>
            {selectedArticleCategory && canDeleteArticle && (
              <>
                <Button
                  tone="danger"
                  variant="solid"
                  leftSection={<LuTrash2 aria-hidden />}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Delete
                </Button>
                <DeleteArticleCategoryDialog
                  kind={kind}
                  articleCategory={selectedArticleCategory}
                  open={isDeleteOpen}
                  onOpenChange={setIsDeleteOpen}
                />
              </>
            )}

            {selectedArticleCategory && canUpdateArticle && (
              <Button
                type="submit"
                form={ARTICLE_CATEGORY_DETAIL_FORM_ID}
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
        <nav className={styles.panel} aria-label={`${kindLabel} categories`}>
          {flatArticleCategoryList.length === 0 ? (
            <p className={styles.empty}>No {kindLower} categories yet.</p>
          ) : (
            <ul className={styles.list}>
              {flatArticleCategoryList.map((articleCategory) => (
                <ArticleCategoryTreeItem
                  key={articleCategory.id}
                  articleCategory={articleCategory}
                  isSelected={articleCategory.id === selectedArticleCategory?.id}
                  onSelect={handleSelect}
                />
              ))}
            </ul>
          )}
        </nav>

        <div className={styles.detail}>
          {selectedArticleCategory ? (
            <ArticleCategoryDetailPane
              key={selectedArticleCategory.id}
              kind={kind}
              articleCategory={selectedArticleCategory}
              flatArticleCategoryList={flatArticleCategoryList}
              formError={selectedFormError}
              onSubmit={(input, onSuccess) =>
                handleSubmit(selectedArticleCategory.id, input, onSuccess)
              }
            />
          ) : (
            <p className={styles.placeholder}>Select a {kindLower} category to edit it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
