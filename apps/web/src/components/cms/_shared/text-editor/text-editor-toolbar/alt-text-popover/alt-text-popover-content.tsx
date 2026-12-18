'use client';

import { useId, useState, type RefObject, type SubmitEvent } from 'react';

import { Button } from '@/components/primitive/button/button';
import { Hint } from '@/components/primitive/hint/hint';
import { TextInput } from '@/components/primitive/text-input/text-input';

import styles from './alt-text-popover-content.module.css';

interface AltTextPopoverContentProps {
  alt: string;
  altInputRef: RefObject<HTMLInputElement | null>;
  onApply: (alt: string) => void;
}

export function AltTextPopoverContent({
  alt,
  altInputRef,
  onApply,
}: AltTextPopoverContentProps) {
  const altId = useId();
  const [nextAlt, setNextAlt] = useState(alt);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    onApply(nextAlt.trim());
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={altId}>
            Alt text
          </label>
          <Hint ariaLabel="Explain the Alt text field">
            Describe the image for people who cannot see it. Leave empty when it only decorates
            the page.
          </Hint>
        </div>
        <TextInput
          ref={altInputRef}
          id={altId}
          name="alt"
          value={nextAlt}
          onChange={(event) => setNextAlt(event.target.value)}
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
