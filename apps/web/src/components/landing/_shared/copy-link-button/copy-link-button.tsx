'use client';

import { LuCopy } from 'react-icons/lu';

import { useToastContext } from '@/providers/toast-provider';

import styles from './copy-link-button.module.css';

interface CopyLinkButtonProps {
  url: string;
}

export function CopyLinkButton({ url }: CopyLinkButtonProps) {
  const { showToast } = useToastContext();

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(url);
      showToast({ variant: 'success', description: 'Link copied.' });
    } catch {
      showToast({
        variant: 'error',
        description: 'Could not copy. Copy the address from the address bar.',
      });
    }
  }

  return (
    <button type="button" onClick={handleClick} className={styles.button}>
      <LuCopy aria-hidden className={styles.icon} />
      <span className={styles.label}>Copy</span>
    </button>
  );
}
