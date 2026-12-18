import type { ErrorDetail } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';

import { ERROR_RESOURCE_TARGET_MAP } from '@/constants/error-constants';

import styles from './action-error-alert.module.css';

interface ActionErrorAlertProps {
  message: string;
  errorDetail?: ErrorDetail;
  onNavigate?: () => void;
}

export function ActionErrorAlert({ message, errorDetail, onNavigate }: ActionErrorAlertProps) {
  const violationList = errorDetail?.violationList ?? [];
  const hiddenCount = (errorDetail?.violationTotal ?? 0) - violationList.length;

  return (
    <div className={styles.alert} role="alert">
      <p className={styles.message}>{message}</p>

      {violationList.length > 0 && (
        <ul className={styles.list}>
          {violationList.map((violation) => {
            const target = ERROR_RESOURCE_TARGET_MAP[violation.resource];

            return (
              <li key={violation.id}>
                <Link
                  href={target.href(violation.id) as Route}
                  className={styles.target}
                  onNavigate={onNavigate}
                >
                  {violation.name || target.label}
                </Link>
              </li>
            );
          })}
          {hiddenCount > 0 && <li className={styles.more}>and {hiddenCount} more</li>}
        </ul>
      )}
    </div>
  );
}
