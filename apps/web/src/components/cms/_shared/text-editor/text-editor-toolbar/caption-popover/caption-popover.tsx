'use client';

import { Popover } from '@base-ui/react/popover';
import { Toolbar } from '@base-ui/react/toolbar';
import { useRef, useState } from 'react';

import { CaptionPopoverContent } from './caption-popover-content';
import styles from './caption-popover.module.css';

const SIDE_OFFSET = 4;

export interface CaptionPopoverClassNames {
  trigger?: string;
}

interface CaptionPopoverProps {
  caption: string;
  classNames?: CaptionPopoverClassNames;
  onApply: (caption: string | null) => void;
}

export function CaptionPopover({ caption, classNames, onApply }: CaptionPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const captionInputRef = useRef<HTMLInputElement>(null);

  function handleApply(nextCaption: string | null) {
    onApply(nextCaption);
    setIsOpen(false);
  }

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Toolbar.Button render={<Popover.Trigger />} className={classNames?.trigger}>
        <span className={styles.label}>Caption</span>
      </Toolbar.Button>

      <Popover.Portal>
        <Popover.Positioner align="start" sideOffset={SIDE_OFFSET}>
          <Popover.Popup
            aria-label="Caption"
            className={styles.popup}
            initialFocus={captionInputRef}
          >
            <CaptionPopoverContent
              caption={caption}
              captionInputRef={captionInputRef}
              onApply={handleApply}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
