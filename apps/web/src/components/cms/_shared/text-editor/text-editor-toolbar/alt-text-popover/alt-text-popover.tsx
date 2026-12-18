'use client';

import { Popover } from '@base-ui/react/popover';
import { Toolbar } from '@base-ui/react/toolbar';
import { useRef, useState } from 'react';

import { AltTextPopoverContent } from './alt-text-popover-content';
import styles from './alt-text-popover.module.css';

const SIDE_OFFSET = 4;

export interface AltTextPopoverClassNames {
  trigger?: string;
}

interface AltTextPopoverProps {
  alt: string;
  classNames?: AltTextPopoverClassNames;
  onApply: (alt: string) => void;
}

export function AltTextPopover({ alt, classNames, onApply }: AltTextPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const altInputRef = useRef<HTMLInputElement>(null);

  function handleApply(nextAlt: string) {
    onApply(nextAlt);
    setIsOpen(false);
  }

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Toolbar.Button render={<Popover.Trigger />} className={classNames?.trigger}>
        <span className={styles.label}>Alt text</span>
      </Toolbar.Button>

      <Popover.Portal>
        <Popover.Positioner align="start" sideOffset={SIDE_OFFSET}>
          <Popover.Popup
            aria-label="Alt text"
            className={styles.popup}
            initialFocus={altInputRef}
          >
            <AltTextPopoverContent alt={alt} altInputRef={altInputRef} onApply={handleApply} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
