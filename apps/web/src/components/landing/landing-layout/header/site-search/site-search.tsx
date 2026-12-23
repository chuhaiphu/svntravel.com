'use client';

import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog } from '@base-ui/react/dialog';
import type { Route } from 'next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LuSearch, LuX } from 'react-icons/lu';
import { useDebounce } from 'use-debounce';

import { Spinner } from '@/components/primitive/spinner/spinner';
import { ERROR_MESSAGES_MAP_EN } from '@/constants/error-constants';
import { SEARCH_DEBOUNCE_MS } from '@/constants/filter-constants';
import type { SiteSearchItem, SiteSearchResponse } from '@/interfaces/site-search-interfaces';

import styles from './site-search.module.css';

interface SiteSearchGroup {
  value: string;
  items: SiteSearchItem[];
}

export function SiteSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState<SiteSearchResponse | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isError, setIsError] = useState(false);

  const trimmedSearchTerm = searchTerm.trim();
  const [debouncedSearchTerm] = useDebounce(trimmedSearchTerm, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (!debouncedSearchTerm) return;

    let ignore = false;
    fetch(`/api/site-search?search=${encodeURIComponent(debouncedSearchTerm)}`)
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((response: SiteSearchResponse | null) => {
        if (ignore) return;
        setSearchResult(response);
        setIsError(response === null);
        setIsPending(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearchTerm]);

  function handleSearchTermChange(nextSearchTerm: string) {
    const nextTrimmedSearchTerm = nextSearchTerm.trim();
    setSearchTerm(nextSearchTerm);
    setIsPending(nextTrimmedSearchTerm !== '' && nextTrimmedSearchTerm !== debouncedSearchTerm);
  }

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (isNextOpen) {
      setSearchTerm('');
      setIsPending(false);
    }
  }

  const groupList: SiteSearchGroup[] =
    trimmedSearchTerm && searchResult
      ? [
          { value: 'Pages', items: searchResult.pageList },
          { value: 'Tours', items: searchResult.tourList },
          { value: 'Blogs', items: searchResult.blogList },
        ].filter((group) => group.items.length > 0)
      : [];

  function formatStatusMessage(): string | null {
    if (!trimmedSearchTerm) return 'Type a keyword to search pages, tours and blogs.';
    if (isError) return ERROR_MESSAGES_MAP_EN._FALLBACK_;
    if (groupList.length === 0) return 'No matching results.';
    return null;
  }

  const statusMessage = formatStatusMessage();

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Trigger aria-label="Search" className={styles.trigger}>
        <LuSearch className={styles.triggerIcon} aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup aria-label="Search" className={styles.popup}>
            <Autocomplete.Root
              open
              inline
              items={groupList}
              filter={null}
              value={searchTerm}
              onValueChange={handleSearchTermChange}
              itemToStringValue={(item: SiteSearchItem) => item.title}
              autoHighlight="always"
              keepHighlight
            >
              <div className={styles.head}>
                <div className={styles.field}>
                  <Autocomplete.Input
                    aria-label="Search pages, tours and blogs"
                    placeholder="Search pages, tours and blogs"
                    className={styles.input}
                  />
                  {isPending ? (
                    <span className={styles.pendingIcon}>
                      <Spinner />
                    </span>
                  ) : (
                    <LuSearch className={styles.fieldIcon} aria-hidden />
                  )}
                </div>
                <Dialog.Close aria-label="Close search" className={styles.close}>
                  <LuX className={styles.closeIcon} aria-hidden />
                </Dialog.Close>
              </div>

              <div className={styles.body}>
                <Autocomplete.Status>
                  {statusMessage && <p className={styles.status}>{statusMessage}</p>}
                </Autocomplete.Status>

                <Autocomplete.List aria-busy={isPending || undefined} className={styles.list}>
                  {(group: SiteSearchGroup) => (
                    <Autocomplete.Group key={group.value} items={group.items}>
                      <Autocomplete.GroupLabel className={styles.groupLabel}>
                        {group.value}
                      </Autocomplete.GroupLabel>
                      <Autocomplete.Collection>
                        {(item: SiteSearchItem) => (
                          <Autocomplete.Item
                            key={item.id}
                            value={item}
                            render={
                              <Link
                                href={item.href as Route}
                                tabIndex={-1}
                                onNavigate={() => handleOpenChange(false)}
                              />
                            }
                            className={styles.item}
                          >
                            {item.title}
                          </Autocomplete.Item>
                        )}
                      </Autocomplete.Collection>
                    </Autocomplete.Group>
                  )}
                </Autocomplete.List>
              </div>
            </Autocomplete.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
