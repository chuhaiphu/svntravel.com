'use client';

import type {
  ArticleCategoryResponse,
  ArticleKind,
  ArticleResponse,
  PaginatedResponse,
  UserResponse,
  Visibility,
} from '@svntravel/contract';
import { PERMISSION_ACTION } from '@svntravel/permission';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuListChecks, LuPlus, LuTrash2 } from 'react-icons/lu';

import { ArticleFormDialog } from '@/components/cms/articles/article-form-dialog/article-form-dialog';
import { DeleteArticleDialog } from '@/components/cms/articles/delete-article-dialog/delete-article-dialog';
import { Badge } from '@/components/primitive/badge/badge';
import { Button } from '@/components/primitive/button/button';
import { DataTable, type DataTableColumn } from '@/components/primitive/data-table/data-table';
import { Pagination } from '@/components/primitive/pagination/pagination';
import { Panel } from '@/components/primitive/panel/panel';
import { SearchInput } from '@/components/primitive/search-input/search-input';
import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';
import {
  CMS_ARTICLES_PATH_BY_ARTICLE_KIND,
  ArticleKindPluralDisplay,
  PERMISSION_RESOURCE_BY_ARTICLE_KIND,
} from '@/constants/article-constants';
import { ALL_FILTER_VALUE } from '@/constants/filter-constants';
import {
  VisibilityBadgeTone,
  VisibilityDisplay,
  VisibilityOptions,
} from '@/constants/visibility-constants';
import { useCollectionParam } from '@/hooks/use-collection-param';
import { useCurrentActorContext } from '@/providers/cms/current-actor-provider';
import { formatDate } from '@/utils/formatter/format-date';
import { generateFlatTreeList } from '@/utils/generator/generate-flat-tree-list';
import { generateTreeList } from '@/utils/generator/generate-tree-list';
import { generateTreeOptionList } from '@/utils/generator/generate-tree-option-list';

import styles from './articles-page-content.module.css';

const VISIBILITY_OPTION_LIST = [
  { value: ALL_FILTER_VALUE, label: 'All statuses' },
  ...VisibilityOptions,
];

interface ArticlesPageContentProps {
  kind: ArticleKind;
  articlePage: PaginatedResponse<ArticleResponse>;
  articleCategoryList: ArticleCategoryResponse[] | null;
  userList: UserResponse[] | null;
  filter: { articleCategoryId?: string; authorUserId?: string; visibility?: Visibility };
}

const generateArticleDetailPath = (kind: ArticleKind, article: ArticleResponse): Route =>
  `${CMS_ARTICLES_PATH_BY_ARTICLE_KIND[kind]}/${article.id}` as Route;

export function ArticlesPageContent({
  kind,
  articlePage,
  articleCategoryList,
  userList,
  filter,
}: ArticlesPageContentProps) {
  const router = useRouter();
  const { can } = useCurrentActorContext();
  const { param, isPending, setSearch, setSort, setPage, setLimit, setFilter } =
    useCollectionParam();
  const [deletingArticleId, setDeletingArticleId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const permissionResource = PERMISSION_RESOURCE_BY_ARTICLE_KIND[kind];
  const canDeleteArticle = can(PERMISSION_ACTION.DELETE, permissionResource);
  const kindPlural = ArticleKindPluralDisplay[kind];
  const kindPluralLower = kindPlural.toLowerCase();

  const articleCategoryTreeList = generateTreeList(articleCategoryList ?? []);
  const flatArticleCategoryList = generateFlatTreeList(articleCategoryTreeList);

  const articleCategoryOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All categories' },
    ...generateTreeOptionList(flatArticleCategoryList),
  ];

  const authorOptionList = [
    { value: ALL_FILTER_VALUE, label: 'All authors' },
    ...(userList ?? []).map((user) => ({ value: user.id, label: user.fullName ?? user.email })),
  ];

  const columnList: DataTableColumn<ArticleResponse>[] = [
    {
      key: 'updatedAt',
      header: 'Updated',
      sortBy: 'updatedAt',
      width: '8rem',
      renderCell: (article) => formatDate(article.updatedAt),
    },
    {
      key: 'title',
      header: 'Title',
      sortBy: 'title',
      renderCell: (article) => (
        <Link href={generateArticleDetailPath(kind, article)} className={styles.name}>
          {article.title}
        </Link>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      renderCell: (article) =>
        article.categories.length === 0 ? (
          <span className={styles.blank}>—</span>
        ) : (
          article.categories.map((category) => category.title).join(', ')
        ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '8rem',
      renderCell: (article) => (
        <Badge tone={VisibilityBadgeTone[article.visibility]}>
          {VisibilityDisplay[article.visibility]}
        </Badge>
      ),
    },
    {
      key: 'author',
      header: 'Author',
      renderCell: (article) =>
        article.author?.fullName ??
        article.author?.email ?? <span className={styles.blank}>—</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      xAlign: 'end',
      width: '6rem',
      renderCell: (article) =>
        !canDeleteArticle ? null : (
          <div className={styles.rowActions}>
            <Tooltip content="Delete">
              <Button
                tone="danger"
                variant="ghost"
                aria-label={`Delete ${article.title}`}
                leftSection={<LuTrash2 aria-hidden />}
                onClick={() => setDeletingArticleId(article.id)}
              />
            </Tooltip>
            <DeleteArticleDialog
              kind={kind}
              article={article}
              open={deletingArticleId === article.id}
              onOpenChange={() => setDeletingArticleId(null)}
            />
          </div>
        ),
    },
  ];

  const { items: articleList, meta } = articlePage;
  const hasNarrowingFilter = Boolean(
    param.search || filter.articleCategoryId || filter.authorUserId || filter.visibility,
  );

  return (
    <div className={styles.sections}>
      <div className={styles.toolbar}>
        <div className={styles.actions}>
          {can(PERMISSION_ACTION.CREATE, permissionResource) && (
            <>
              <Button
                tone="brand"
                variant="solid"
                leftSection={<LuPlus aria-hidden />}
                onClick={() => setIsCreateOpen(true)}
              >
                Add new
              </Button>
              <ArticleFormDialog
                kind={kind}
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
              />
            </>
          )}
        </div>

        <div className={styles.filtering}>
          <SearchInput
            defaultValue={param.search}
            placeholder="Search by title"
            aria-label={`Search ${kindPluralLower}`}
            onChange={(event) => setSearch(event.target.value)}
            classNames={{ wrapper: styles.search }}
          />

          {articleCategoryList && (
            <SingleSelect
              value={filter.articleCategoryId ?? ALL_FILTER_VALUE}
              onValueChange={(value) =>
                setFilter({ articleCategoryId: value === ALL_FILTER_VALUE ? undefined : value })
              }
              options={articleCategoryOptionList}
              ariaLabel="Filter by category"
              classNames={{ trigger: styles.filter }}
            />
          )}

          <SingleSelect
            value={filter.visibility ?? ALL_FILTER_VALUE}
            onValueChange={(value) =>
              setFilter({ visibility: value === ALL_FILTER_VALUE ? undefined : value })
            }
            options={VISIBILITY_OPTION_LIST}
            ariaLabel="Filter by status"
            classNames={{ trigger: styles.filter }}
          />

          {userList && (
            <SingleSelect
              value={filter.authorUserId ?? ALL_FILTER_VALUE}
              onValueChange={(value) =>
                setFilter({ authorUserId: value === ALL_FILTER_VALUE ? undefined : value })
              }
              options={authorOptionList}
              ariaLabel="Filter by author"
              classNames={{ trigger: styles.filter }}
            />
          )}
        </div>
      </div>

      <Panel icon={LuListChecks} title={`All ${kindPlural}`}>
        <DataTable
          columns={columnList}
          data={articleList}
          getRowKey={(article) => article.id}
          onRowClick={(article) => router.push(generateArticleDetailPath(kind, article))}
          ariaLabel={`${kindPlural} table`}
          emptyMessage={
            hasNarrowingFilter
              ? `No ${kindPluralLower} match the filters.`
              : `No ${kindPluralLower} yet.`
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
        countLabel={kindPluralLower}
        onPageChange={setPage}
        pageSize={meta.limit}
        onPageSizeChange={setLimit}
        isLoading={isPending}
      />
    </div>
  );
}
