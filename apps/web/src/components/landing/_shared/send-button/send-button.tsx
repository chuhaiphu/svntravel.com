import { SubmitFormIcon } from '@/components/primitive/icon/submit-form-icon';
import { Loader } from '@/components/primitive/loader/loader';

import styles from './send-button.module.css';

interface SendButtonProps {
  // True until the captcha confirms that the visitor is a person.
  isVerifying: boolean;
  isPending: boolean;
}

export function SendButton({ isVerifying, isPending }: SendButtonProps) {
  const isLocked = isVerifying || isPending;

  return (
    <button
      type="submit"
      disabled={isLocked}
      aria-busy={isPending || undefined}
      className={styles.button}
    >
      <span className={styles.label}>{isVerifying ? 'Verifying…' : 'Send'}</span>
      {isLocked ? (
        <span className={styles.loader}>
          <Loader />
        </span>
      ) : (
        <SubmitFormIcon className={styles.icon} />
      )}
    </button>
  );
}
