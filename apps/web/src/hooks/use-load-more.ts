'use client';

import type { PaginatedResponse } from '@svntravel/contract';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { ERROR_MESSAGES_MAP_EN } from '@/constants/error-constants';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import { useToastContext } from '@/providers/toast-provider';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

interface LoadMoreOptions<Item> {
  apiPath: string;
  filter: Record<string, string | undefined>;
  firstItemList: Item[];
  firstTotal: number;
}

/**
 * The items of a landing list, which grows by one page each time `loadMore` runs.
 *
 * @param apiPath - The route handler that answers one page, e.g. `'/api/tours'`.
 * @param filter - The query parameters of the list, e.g. `{ tourCategoryId: 'sa-pa-uuid' }`.
 * @param firstItemList - The first 12 items, which are already in the HTML of the server.
 * @param firstTotal - The number of items in the whole list, e.g. `30`.
 * @returns `itemList` holds 12 items, then 24, then 30, and `hasMore` turns `false` at 30.
 *   `loadMore` moves the focus to the first new child of the element that takes `listRef`.
 *   When a page fails to load, the list stays as it is and an error toast shows.
 */
export function useLoadMore<Item extends { id: string }>({
  apiPath,
  filter,
  firstItemList,
  firstTotal,
}: LoadMoreOptions<Item>) {
  const { showToast } = useToastContext();
  const listRef = useRef<HTMLDivElement>(null);
  const [loadedPageList, setLoadedPageList] = useState<PaginatedResponse<Item>[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // An item published between two presses moves the others down, so the next page can repeat one of them.
  const loadedItemList = loadedPageList.flatMap((loadedPage) => loadedPage.items);
  const itemByIdMap = new Map(
    [...firstItemList, ...loadedItemList].map((item) => [item.id, item]),
  );
  const itemList = [...itemByIdMap.values()];

  const pageCount = 1 + loadedPageList.length;
  const total = loadedPageList.at(-1)?.meta.total ?? firstTotal;
  const hasMore = pageCount * LOAD_MORE_PAGE_SIZE < total;

  async function loadMore() {
    if (isLoadingMore) return;
    setIsLoadingMore(true);

    const queryString = generateFilterQueryString({ ...filter, page: pageCount + 1 });
    const nextPage: PaginatedResponse<Item> | null = await fetch(`${apiPath}${queryString}`)
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);

    if (!nextPage) {
      setIsLoadingMore(false);
      showToast({ variant: 'error', description: ERROR_MESSAGES_MAP_EN._FALLBACK_ });
      return;
    }

    flushSync(() => {
      setIsLoadingMore(false);
      setLoadedPageList([...loadedPageList, nextPage]);
    });
    // The new items appear where the button was, so the page stays at the same scroll position.
    const firstNewItemElement = listRef.current?.children[itemList.length];
    if (firstNewItemElement instanceof HTMLElement) {
      firstNewItemElement.focus({ preventScroll: true });
    }
  }

  return { listRef, itemList, total, hasMore, isLoadingMore, loadMore };
}
