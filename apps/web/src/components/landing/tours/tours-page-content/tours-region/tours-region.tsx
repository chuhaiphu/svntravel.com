'use client';

import type { ReactNode } from 'react';

import { SvntravelLogoIcon } from '@/components/primitive/icon/svntravel-logo-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { useProvinceFilterTransitionContext } from '@/providers/landing/province-filter-transition-provider';

import styles from './tours-region.module.css';

interface ToursRegionProps {
  children: ReactNode;
}

export function ToursRegion({ children }: ToursRegionProps) {
  const { isPending } = useProvinceFilterTransitionContext();

  return (
    <LoadingRegion
      isLoading={isPending}
      loader={
        <Loader
          size="md"
          mark={<SvntravelLogoIcon />}
          classNames={{ root: styles.loader, mark: styles.loaderMark }}
        />
      }
      classNames={{ overlay: styles.overlay }}
    >
      {children}
    </LoadingRegion>
  );
}
