'use client';

import { Popover } from '@base-ui/react/popover';
import { Toolbar } from '@base-ui/react/toolbar';
import { useState } from 'react';
import { LuLink } from 'react-icons/lu';

import { Tooltip } from '@/components/primitive/tooltip/tooltip';

import { LinkPopoverContent } from './link-popover-content';
import styles from './link-popover.module.css';

const SIDE_OFFSET = 4;

export interface LinkPopoverClassNames {
  trigger?: string;
}

interface LinkPopoverProps {
  href: string | null;
  classNames?: LinkPopoverClassNames;
  onApply: (href: string) => void;
  onRemove: () => void;
}

export function LinkPopover({ href, classNames, onApply, onRemove }: LinkPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleApply(nextHref: string) {
    onApply(nextHref);
    setIsOpen(false);
  }

  function handleRemove() {
    onRemove();
    setIsOpen(false);
  }

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip content="Link">
        <Toolbar.Button
          render={<Popover.Trigger />}
          aria-label="Link"
          className={classNames?.trigger}
        >
          <LuLink aria-hidden />
        </Toolbar.Button>
      </Tooltip>

      <Popover.Portal>
        <Popover.Positioner align="start" sideOffset={SIDE_OFFSET}>
          <Popover.Popup aria-label="Link" className={styles.popup}>
            <LinkPopoverContent href={href} onApply={handleApply} onRemove={handleRemove} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
