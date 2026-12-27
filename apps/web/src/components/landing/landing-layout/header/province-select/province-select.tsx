'use client';

import type { Province } from '@svntravel/contract';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { LocationIcon } from '@/components/primitive/icon/location-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { MultiSelect } from '@/components/primitive/multi-select/multi-select';
import { PROVINCE_OPTION_LIST } from '@/constants/province-constants';
import { useProvinceFilterTransitionContext } from '@/providers/landing/province-filter-transition-provider';
import { generateMatchedProvinceOptionList } from '@/utils/generator/generate-matched-province-option-list';
import { generateToursPath } from '@/utils/generator/generate-tours-path';
import { parseProvinceList } from '@/utils/parser/parse-province-list';

import styles from './province-select.module.css';

export function ProvinceSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isPending, startTransition } = useProvinceFilterTransitionContext();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [draftProvinceList, setDraftProvinceList] = useState<Province[] | null>(null);

  // Until the first tick the select shows the provinces in the URL.
  const appliedProvinceList = parseProvinceList(searchParams.getAll('provinces'));
  const provinceList = draftProvinceList ?? appliedProvinceList;

  function handleOpenChange(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    setDraftProvinceList(null);
  }

  function handleApply() {
    const toursPath = generateToursPath(provinceList);

    // The select stays open until the tours of these provinces are on the screen.
    startTransition(() => {
      if (pathname === '/tours') router.replace(toursPath);
      else router.push(toursPath);
      setIsOpen(false);
    });
  }

  return (
    <MultiSelect
      searchable
      ariaLabel="Filter tours by province"
      values={provinceList}
      onValuesChange={(values) => setDraftProvinceList(parseProvinceList(values))}
      options={generateMatchedProvinceOptionList(searchTerm)}
      selectedOptions={PROVINCE_OPTION_LIST}
      searchTerm={searchTerm}
      onSearchTermChange={setSearchTerm}
      searchPlaceholder="Search provinces"
      emptyMessage="No matching results."
      open={isOpen}
      onOpenChange={handleOpenChange}
      renderTrigger={() => (
        <>
          <LocationIcon className={styles.triggerIcon} />
          {appliedProvinceList.length > 0 && (
            <span className={styles.count}>{appliedProvinceList.length}</span>
          )}
        </>
      )}
      renderFooter={() => (
        <>
          <button
            type="button"
            onClick={() => setDraftProvinceList([])}
            className={styles.clear}
          >
            Clear
          </button>
          <button
            type="button"
            disabled={isPending}
            aria-busy={isPending || undefined}
            onClick={handleApply}
            className={styles.apply}
          >
            <span className={styles.label}>Apply</span>
            {isPending && <Loader />}
          </button>
        </>
      )}
      classNames={{
        trigger: styles.trigger,
        content: styles.popup,
        searchField: styles.searchField,
        emptyMessage: styles.emptyMessage,
        option: styles.option,
        box: styles.box,
        footer: styles.footer,
      }}
    />
  );
}
