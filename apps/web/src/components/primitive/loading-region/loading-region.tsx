import type { ReactNode } from 'react';

import { VinaupLogoIcon } from '@/components/primitive/icon/vinaup-logo-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './loading-region.module.css';

export interface LoadingRegionClassNames {
  root?: string;
  overlay?: string;
}

export interface LoadingRegionProps {
  isLoading?: boolean;
  // Drawn in the middle of the overlay.
  // `null` leaves the overlay alone, for a second region that waits on the same load.
  loader?: ReactNode;
  classNames?: LoadingRegionClassNames;
  // The component that the overlay covers.
  children: ReactNode;
}

export function LoadingRegion({
  isLoading = false,
  loader = <Loader size="md" mark={<VinaupLogoIcon />} />,
  classNames,
  children,
}: LoadingRegionProps) {
  return (
    <div aria-busy={isLoading} className={generateClassNames(classNames?.root, styles.root)}>
      {children}

      {isLoading && (
        <div className={generateClassNames(classNames?.overlay, styles.overlay)}>
          {loader && <div className={styles.loader}>{loader}</div>}
        </div>
      )}
    </div>
  );
}
