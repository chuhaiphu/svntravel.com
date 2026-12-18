import type { ReactNode } from 'react';

import styles from './description-list.module.css';

export interface DescriptionListItem {
  term: string;
  description: ReactNode;
  emptyMessage?: string;
}

export interface DescriptionListClassNames {
  root?: string;
  item?: string;
  term?: string;
  description?: string;
}

export interface DescriptionListProps {
  itemList: DescriptionListItem[];
  classNames?: DescriptionListClassNames;
}

export function DescriptionList({ itemList, classNames }: DescriptionListProps) {
  return (
    <dl className={classNames?.root}>
      {itemList.map(({ term, description, emptyMessage = 'Not set' }) => (
        <div key={term} className={classNames?.item}>
          <dt className={classNames?.term}>{term}</dt>
          <dd className={classNames?.description}>
            {description ?? <span className={styles.empty}>{emptyMessage}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
