'use client';

import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog } from '@base-ui/react/dialog';
import type { Route } from 'next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LuSearch, LuX } from 'react-icons/lu';

import { SvntravelLogoIcon } from '@/components/primitive/icon/svntravel-logo-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { ERROR_MESSAGES_MAP_EN } from '@/constants/error-constants';
import { SEARCH_DEBOUNCE_MS } from '@/constants/filter-constants';
import type { SiteSearchItem, SiteSearchResponse } from '@/interfaces/site-search-interfaces';

import styles from './site-search.module.css';

interface SiteSearchGroup {
  value: string;
  items: SiteSearchItem[];
}

async function fetchSearchResult(searchTerm: string): Promise<SiteSearchResponse> {
  const response = await fetch(`/api/site-search?search=${encodeURIComponent(searchTerm)}`);
  if (!response.ok) throw new Error(`The site search failed with status ${response.status}.`);

  return response.json();
}

export function SiteSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState<SiteSearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  const hasSearchTerm = searchTerm.trim() !== '';

  useEffect(() => {
    if (!hasSearchTerm) return;

    let ignore = false;

    async function loadSearchResult() {
      try {
        const loadedSearchResult = await fetchSearchResult(searchTerm);
        if (ignore) return;

        setSearchResult(loadedSearchResult);
      } catch {
        if (ignore) return;

        setSearchResult(null);
        setIsError(true);
      }

      setIsLoading(false);
    }

    const timeoutId = setTimeout(loadSearchResult, SEARCH_DEBOUNCE_MS);

    // This cleanup runs when the term changes,
    // so the answer for an older term never reaches the screen.
    return () => {
      ignore = true;
      clearTimeout(timeoutId);
    };
  }, [searchTerm, hasSearchTerm]);

  function handleSearchTermChange(nextSearchTerm: string) {
    setSearchTerm(nextSearchTerm);
    setIsLoading(nextSearchTerm.trim() !== '');
    setIsError(false);
  }

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (isNextOpen) handleSearchTermChange('');
  }

  const groupList: SiteSearchGroup[] =
    hasSearchTerm && searchResult
      ? [
          { value: 'Pages', items: searchResult.pageList },
          { value: 'Tours', items: searchResult.tourList },
          { value: 'Blogs', items: searchResult.blogList },
        ].filter((group) => group.items.length > 0)
      : [];
  const hasResult = groupList.length > 0;

  function formatStatusMessage(): string | null {
    if (!hasSearchTerm) return 'Type a keyword to search pages, tours and blogs.';
    if (isError) return ERROR_MESSAGES_MAP_EN._FALLBACK_;
    if (isLoading || hasResult) return null;
    return 'No matching results.';
  }

  const statusMessage = formatStatusMessage();
  const loader = (
    <Loader
      size="md"
      mark={<SvntravelLogoIcon />}
      classNames={{ root: styles.loader, mark: styles.loaderMark }}
    />
  );

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        className={styles.trigger}
        onClick={() => handleOpenChange(true)}
      >
        <LuSearch className={styles.triggerIcon} aria-hidden />
      </button>

      <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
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
                    <LuSearch className={styles.fieldIcon} aria-hidden />
                  </div>
                  <Dialog.Close aria-label="Close search" className={styles.close}>
                    <LuX className={styles.closeIcon} aria-hidden />
                  </Dialog.Close>
                </div>

                <div aria-busy={isLoading} className={styles.body}>
                  <Autocomplete.Status>
                    {statusMessage && <p className={styles.status}>{statusMessage}</p>}
                  </Autocomplete.Status>

                  {/* Without results there is nothing to cover, so the loader stands alone. */}
                  {isLoading && !hasResult && <div className={styles.loading}>{loader}</div>}

                  <LoadingRegion
                    isLoading={isLoading && hasResult}
                    loader={loader}
                    classNames={{ overlay: styles.overlay }}
                  >
                    <Autocomplete.List className={styles.list}>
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
                                disabled={isLoading}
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
                  </LoadingRegion>
                </div>
              </Autocomplete.Root>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
