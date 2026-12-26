'use client';

import type { CollectionParam } from '@svntravel/contract';
import type { Route } from 'next';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useRef, useTransition } from 'react';
import { useDebouncedCallback } from 'use-debounce';

import { SEARCH_DEBOUNCE_MS } from '@/constants/filter-constants';
import { generateFilterQueryString } from '@/utils/generator/generate-filter-query-string';

function generateCollectionParamObj<Param extends CollectionParam>(
  currentParamObj: Param,
  newParamObj: Partial<Param>,
): Param {
  const shouldResetPageParam = Object.keys(newParamObj).some((key) => key !== 'page');

  return {
    ...currentParamObj,
    ...newParamObj,
    ...(shouldResetPageParam && { page: undefined }),
  };
}

export interface ListParam extends CollectionParam {
  [filterName: string]: string | number | undefined;
}

export function useCollectionParam() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // The params of the last navigation asked for.
  // `searchParams` holds them only once that navigation is done.
  const requestedParamRef = useRef<ListParam>({});

  const sortOrderParam = searchParams.get('sortOrder');

  const param: ListParam = {
    page: Number(searchParams.get('page')) || undefined,
    limit: Number(searchParams.get('limit')) || undefined,
    search: searchParams.get('search') ?? undefined,
    sortBy: searchParams.get('sortBy') ?? undefined,
    sortOrder:
      sortOrderParam === 'asc' || sortOrderParam === 'desc' ? sortOrderParam : undefined,
  };

  function applyParam(newParamObj: Partial<ListParam>) {
    const currentParamObj: ListParam = {
      ...Object.fromEntries(searchParams.entries()),
      ...param,
    };
    // A filter picked while another one is still loading adds to it.
    const baseParamObj = isPending ? requestedParamRef.current : currentParamObj;
    const nextParamObj = generateCollectionParamObj(baseParamObj, newParamObj);
    const nextUrl = `${pathname}${generateFilterQueryString(nextParamObj)}` as Route;

    requestedParamRef.current = nextParamObj;
    startTransition(() => router.replace(nextUrl, { scroll: false }));
  }

  const setSearch = useDebouncedCallback(
    (value: string) => applyParam({ search: value.trim() || undefined }),
    SEARCH_DEBOUNCE_MS,
  );

  function clearSearch() {
    setSearch('');
    setSearch.flush();
  }

  function setSort(sortBy: string) {
    const isSameField = param.sortBy === sortBy;

    applyParam({
      sortBy,
      sortOrder: isSameField && param.sortOrder === 'asc' ? 'desc' : 'asc',
    });
  }

  function setPage(page: number) {
    applyParam({ page });
  }

  function setLimit(limit: number) {
    applyParam({ limit });
  }

  function setFilter(newParamObj: Partial<ListParam>) {
    applyParam(newParamObj);
  }

  return { param, isPending, setSearch, clearSearch, setSort, setPage, setLimit, setFilter };
}
