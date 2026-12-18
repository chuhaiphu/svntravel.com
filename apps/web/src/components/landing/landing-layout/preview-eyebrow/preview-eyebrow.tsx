import { DRAFT_MODE_DISABLE_ROUTE_PATH } from '@/constants/draft-mode-constants';

import styles from './preview-eyebrow.module.css';

export function PreviewEyebrow() {
  return (
    <aside role="status" className={styles.previewEyebrow}>
      <p className={styles.text}>You are viewing the site in admin preview mode.</p>
      <a href={DRAFT_MODE_DISABLE_ROUTE_PATH} className={styles.exitLink}>
        <span className={styles.label}>Exit</span>
      </a>
    </aside>
  );
}
