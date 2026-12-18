'use client';

import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { SingleSelect } from '@/components/primitive/single-select/single-select';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './pagination.module.css';

const PAGE_SIZE_OPTION_LIST = [5, 10, 20, 50, 100].map((pageSize) => ({
  value: String(pageSize),
  label: `${pageSize} rows`,
}));

const PAGE_ELLIPSIS = 'ellipsis';

type PaginationItem = number | typeof PAGE_ELLIPSIS;

const SIBLING_COUNT = 1;

function generatePageNumberList(start: number, end: number): number[] {
  const length = end - start + 1;
  return Array.from({ length }, (_, index) => start + index);
}

export interface PaginationClassNames {
  wrapper?: string;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalCount?: number;
  countLabel?: string;
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptionList?: { value: string; label: string }[];
  pageSizeAriaLabel?: string;
  classNames?: PaginationClassNames;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalCount,
  countLabel,
  pageSize,
  onPageSizeChange,
  pageSizeOptionList = PAGE_SIZE_OPTION_LIST,
  pageSizeAriaLabel = 'Rows per page',
  classNames,
}: PaginationProps) {
  const isPageSizeVisible = pageSize !== undefined && onPageSizeChange !== undefined;
  const isTotalVisible = totalCount !== undefined;
  const isNavVisible = totalPages > 1;
  if (!isPageSizeVisible && !isTotalVisible && !isNavVisible) return null;

  // If current page is 1, then lesserSiblingPage is also the current page.
  const lesserSiblingPage = Math.max(1, currentPage - SIBLING_COUNT);
  // If current page is the last page in the list, then greaterSiblingPage is also the current page.
  const greaterSiblingPage = Math.min(totalPages, currentPage + SIBLING_COUNT);

  // Only show ellipsis when current page is far enough from the first page or the last page.
  const showLeftEllipsis = currentPage > 4;
  const showRightEllipsis = currentPage < totalPages - 3;

  let paginationItemList: PaginationItem[];
  if (totalPages < 1) paginationItemList = [];
  else if (!showLeftEllipsis && !showRightEllipsis)
    paginationItemList = generatePageNumberList(1, totalPages);
  else if (!showLeftEllipsis)
    paginationItemList = [
      ...generatePageNumberList(1, greaterSiblingPage),
      PAGE_ELLIPSIS,
      totalPages,
    ];
  else if (!showRightEllipsis)
    paginationItemList = [
      1,
      PAGE_ELLIPSIS,
      ...generatePageNumberList(lesserSiblingPage, totalPages),
    ];
  else
    paginationItemList = [
      1,
      PAGE_ELLIPSIS,
      ...generatePageNumberList(lesserSiblingPage, greaterSiblingPage),
      PAGE_ELLIPSIS,
      totalPages,
    ];

  return (
    <div className={generateClassNames(classNames?.wrapper, styles.pagination)}>
      {isPageSizeVisible && (
        <SingleSelect
          value={String(pageSize)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
          options={pageSizeOptionList}
          ariaLabel={pageSizeAriaLabel}
        />
      )}

      {isTotalVisible && (
        <p className={styles.total}>
          {totalCount} {countLabel}
        </p>
      )}

      {isNavVisible && (
        <nav aria-label="Pagination" className={styles.nav}>
          <button
            type="button"
            className={styles.step}
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
          >
            <LuChevronLeft aria-hidden />
          </button>

          {paginationItemList.map((pageItem, pageItemIndex) =>
            pageItem === PAGE_ELLIPSIS ? (
              <span
                key={`${PAGE_ELLIPSIS}-${pageItemIndex}`}
                className={styles.ellipsis}
                aria-hidden
              >
                …
              </span>
            ) : (
              <button
                key={pageItem}
                type="button"
                className={generateClassNames(
                  styles.page,
                  pageItem === currentPage ? styles.current : undefined,
                )}
                onClick={() => {
                  if (pageItem === currentPage) return;
                  onPageChange(pageItem);
                }}
                aria-current={pageItem === currentPage ? 'page' : undefined}
                aria-label={`Page ${pageItem}`}
              >
                <span className={styles.label}>{pageItem}</span>
              </button>
            ),
          )}

          <button
            type="button"
            className={styles.step}
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
          >
            <LuChevronRight aria-hidden />
          </button>
        </nav>
      )}
    </div>
  );
}
