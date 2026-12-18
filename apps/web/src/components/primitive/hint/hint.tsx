'use client';

import { Popover as BaseUiPopover } from '@base-ui/react/popover';
import { useState, type ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { LuInfo, LuTriangleAlert } from 'react-icons/lu';

import { POPUP_HOVER_DELAY_MS } from '@/constants/popup-constants';

import styles from './hint.module.css';

const SIDE_OFFSET = 10;

export type HintTone = 'info' | 'warning';

const TONE_ICON: Record<HintTone, IconType> = {
  info: LuInfo,
  warning: LuTriangleAlert,
};

const TRIGGER_TONE_CLASS: Record<HintTone, string> = {
  info: styles.trigger,
  warning: styles.triggerWarning,
};

const POPUP_TONE_CLASS: Record<HintTone, string> = {
  info: styles.popup,
  warning: styles.popupWarning,
};

export interface HintProps {
  ariaLabel: string;
  title?: string;
  tone?: HintTone;
  children: ReactNode;
}

export function Hint({ ariaLabel, title, tone = 'info', children }: HintProps) {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = TONE_ICON[tone];

  function handleOpenChange(
    isNextOpen: boolean,
    eventDetails: BaseUiPopover.Root.ChangeEventDetails,
  ) {
    if (isOpen && eventDetails.reason === 'trigger-press') eventDetails.cancel();
    else setIsOpen(isNextOpen);
  }

  return (
    <BaseUiPopover.Root open={isOpen} onOpenChange={handleOpenChange}>
      <BaseUiPopover.Trigger
        openOnHover
        delay={POPUP_HOVER_DELAY_MS}
        aria-label={ariaLabel}
        className={TRIGGER_TONE_CLASS[tone]}
      >
        <Icon aria-hidden />
      </BaseUiPopover.Trigger>

      <BaseUiPopover.Portal>
        <BaseUiPopover.Positioner side="top" align="start" sideOffset={SIDE_OFFSET}>
          <BaseUiPopover.Popup aria-label={ariaLabel} className={POPUP_TONE_CLASS[tone]}>
            {title && (
              <BaseUiPopover.Title className={styles.title}>{title}</BaseUiPopover.Title>
            )}
            <BaseUiPopover.Description render={<div />} className={styles.body}>
              {children}
            </BaseUiPopover.Description>
          </BaseUiPopover.Popup>
        </BaseUiPopover.Positioner>
      </BaseUiPopover.Portal>
    </BaseUiPopover.Root>
  );
}
