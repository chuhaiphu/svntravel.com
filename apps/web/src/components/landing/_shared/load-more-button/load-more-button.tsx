import { Loader } from '@/components/primitive/loader/loader';

import styles from './load-more-button.module.css';

interface LoadMoreButtonProps {
  hasMore: boolean;
  isLoading: boolean;
  onClick: () => void;
}

export function LoadMoreButton({ hasMore, isLoading, onClick }: LoadMoreButtonProps) {
  if (!hasMore) return null;

  return (
    <button
      type="button"
      disabled={isLoading}
      aria-busy={isLoading || undefined}
      onClick={onClick}
      className={styles.button}
    >
      <span className={styles.label}>Load more</span>
      {isLoading && <Loader />}
    </button>
  );
}
