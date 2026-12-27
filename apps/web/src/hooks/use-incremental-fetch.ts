'use client';

import type { PaginatedResponse } from '@svntravel/contract';
import { useState } from 'react';

import { ERROR_MESSAGES_MAP_EN } from '@/constants/error-constants';
import { LOAD_MORE_PAGE_SIZE } from '@/constants/filter-constants';
import { useToastContext } from '@/providers/toast-provider';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

interface UseIncrementalFetchOptions<Item> {
  apiPath: string;
  filter: Record<string, string | string[] | undefined>;
  initialItemList: Item[];
  initialTotal: number;
}

async function fetchListPage<Item>(requestUrl: string): Promise<PaginatedResponse<Item>> {
  const response = await fetch(requestUrl);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * Appends the next pages of a landing list to its first page, which the server has already rendered.
 *
 * @param apiPath - The route handler that answers one page, e.g. `'/api/tours'`.
 * @param filter - The filter of the first page, e.g. `{ tourCategoryId: 'sa-pa-uuid' }`
 *   or `{ provinces: ['HA_NOI', 'HUE'] }`.
 *   Every next page sends the same filter, so `total` always counts the same list.
 * @param initialItemList - The items of the first page, e.g. 12 tours.
 * @param initialTotal - The number of items in the whole list, e.g. `30`.
 * @returns `itemList` holds 12 items, then 24, then 30, and `hasMore` turns `false` at 30.
 *   When a request fails, the list stays as it is and an error toast shows.
 */
export function useIncrementalFetch<Item extends { id: string }>({
  apiPath,
  filter,
  initialItemList,
  initialTotal,
}: UseIncrementalFetchOptions<Item>) {
  const { showToast } = useToastContext();
  const [extraPageList, setExtraPageList] = useState<PaginatedResponse<Item>[]>([]);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  // An item published between two requests moves the others down, so two pages can hold the same item.
  // The Map keeps one entry for each id, so that item shows once.
  const itemByIdMap = new Map<string, Item>();
  for (const item of initialItemList) {
    itemByIdMap.set(item.id, item);
  }
  for (const extraPage of extraPageList) {
    for (const item of extraPage.items) {
      itemByIdMap.set(item.id, item);
    }
  }
  const itemList = Array.from(itemByIdMap.values());

  const fetchedPageCount = 1 + extraPageList.length;
  const total = extraPageList.at(-1)?.meta.total ?? initialTotal;
  const hasMore = fetchedPageCount * LOAD_MORE_PAGE_SIZE < total;

  async function fetchMore() {
    if (isFetchingMore) return;

    const queryString = generateFilterQueryString({ ...filter, page: fetchedPageCount + 1 });
    const requestUrl = `${apiPath}${queryString}`;

    setIsFetchingMore(true);
    try {
      const nextPage = await fetchListPage<Item>(requestUrl);
      setExtraPageList((prevExtraPageList) => [...prevExtraPageList, nextPage]);
    } catch {
      showToast({ variant: 'error', description: ERROR_MESSAGES_MAP_EN._FALLBACK_ });
    }
    setIsFetchingMore(false);
  }

  return { itemList, total, hasMore, isFetchingMore, fetchMore };
}
