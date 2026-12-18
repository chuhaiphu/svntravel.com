'use client';

import type { MouseEvent } from 'react';

import { Button, type ButtonProps } from '@/components/primitive/button/button';

type CopyButtonProps = ButtonProps & {
  content: string;
  onCopyResult: (isCopied: boolean) => void;
};

export function CopyButton({
  content,
  onCopyResult,
  onClick,
  ...buttonProps
}: CopyButtonProps) {
  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);

    try {
      await navigator.clipboard.writeText(content);
      onCopyResult(true);
    } catch {
      onCopyResult(false);
    }
  }

  return <Button {...buttonProps} onClick={handleClick} />;
}
