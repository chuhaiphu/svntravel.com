import { Loader } from '@/components/primitive/loader/loader';

import styles from './load-more-button.module.css';

interface LoadMoreButtonProps {
  hasMore: boolean;
  isLoading: boolean;
  statusMessage: string;
  onClick: () => void;
}

export function LoadMoreButton({
  hasMore,
  isLoading,
  statusMessage,
  onClick,
}: LoadMoreButtonProps) {
  return (
    <>
      {/* Screen readers read this message each time it changes, also after the last page hides the button. */}
      <p role="status" className={styles.status}>
        {statusMessage}
      </p>

      {hasMore && (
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
      )}
    </>
  );
}
