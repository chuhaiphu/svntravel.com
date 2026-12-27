'use client';

import { PROVINCE_COUNT_MAX, type Province } from '@svntravel/contract';
import { useState } from 'react';

import { MultiSelect } from '@/components/primitive/multi-select/multi-select';
import { PROVINCE_OPTION_LIST } from '@/constants/province-constants';
import { generateMatchedProvinceOptionList } from '@/utils/generator/generate-matched-province-option-list';

import styles from './province-section.module.css';

interface ProvinceSectionProps {
  provinces: Province[];
  provincesError?: string;
  disabled: boolean;
  onProvincesChange: (provinces: Province[]) => void;
}

export function ProvinceSection({
  provinces,
  provincesError,
  disabled,
  onProvincesChange,
}: ProvinceSectionProps) {
  const [provinceSearchTerm, setProvinceSearchTerm] = useState('');

  function handleProvincesChange(valueList: string[]) {
    const nextProvinces = valueList.flatMap((value) => {
      const nextProvince = PROVINCE_OPTION_LIST.find((option) => option.value === value);
      return nextProvince ? [nextProvince.value] : [];
    });
    onProvincesChange(nextProvinces);
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Provinces</h2>

      <div className={styles.field}>
        <MultiSelect
          searchable
          values={provinces}
          onValuesChange={handleProvincesChange}
          options={generateMatchedProvinceOptionList(provinceSearchTerm)}
          selectedOptions={PROVINCE_OPTION_LIST}
          searchTerm={provinceSearchTerm}
          onSearchTermChange={setProvinceSearchTerm}
          emptyMessage={provinceSearchTerm ? 'No matching results.' : 'No options yet.'}
          searchPlaceholder="Search by name"
          placeholder={`Select up to ${PROVINCE_COUNT_MAX} provinces`}
          ariaLabel="Provinces"
          disabled={disabled}
          classNames={{ trigger: styles.control }}
        />
        {provincesError && (
          <span className={styles.error} role="alert">
            {provincesError}
          </span>
        )}
      </div>
    </section>
  );
}
