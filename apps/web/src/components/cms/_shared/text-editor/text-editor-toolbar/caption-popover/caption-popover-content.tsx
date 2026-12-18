'use client';

import { trimToNull } from '@svntravel/contract';
import { useId, useState, type RefObject, type SubmitEvent } from 'react';

import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { TextInput } from '@/components/primitive/text-input/text-input';

import styles from './caption-popover-content.module.css';

interface CaptionPopoverContentProps {
  caption: string;
  captionInputRef: RefObject<HTMLInputElement | null>;
  onApply: (caption: string | null) => void;
}

export function CaptionPopoverContent({
  caption,
  captionInputRef,
  onApply,
}: CaptionPopoverContentProps) {
  const captionId = useId();
  const [nextCaption, setNextCaption] = useState(caption);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    onApply(trimToNull(nextCaption));
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={captionId}>
            Caption
          </label>
          <Hint ariaLabel="Explain the Caption field">
            Shown under the image on the website. Leave empty to show no caption.
          </Hint>
        </div>
        <TextInput
          ref={captionInputRef}
          id={captionId}
          name="caption"
          value={nextCaption}
          onChange={(event) => setNextCaption(event.target.value)}
          classNames={{ wrapper: styles.field, input: styles.input }}
        />
      </div>

      <div className={styles.actions}>
        <Button type="submit" tone="brand" variant="solid">
          Apply
        </Button>
      </div>
    </form>
  );
}
