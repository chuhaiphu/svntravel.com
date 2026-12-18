'use client';

import { Tooltip as BaseUiTooltip } from '@base-ui/react/tooltip';
import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react';

import { POPUP_HOVER_DELAY_MS } from '@/constants/popup-constants';

import styles from './tooltip.module.css';

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

const SIDE_OFFSET = 6;
const ARROW_HEIGHT = 5;

export interface TooltipProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'className' | 'content' | 'children'
> {
  content: ReactNode;
  side?: TooltipSide;
  children: ReactElement;
}

export function Tooltip({ content, side, children, ...triggerProps }: TooltipProps) {
  return (
    <BaseUiTooltip.Root>
      <BaseUiTooltip.Trigger
        {...triggerProps}
        render={children}
        delay={POPUP_HOVER_DELAY_MS}
        closeOnClick={false}
      />

      <BaseUiTooltip.Portal>
        <BaseUiTooltip.Positioner side={side} sideOffset={SIDE_OFFSET + ARROW_HEIGHT}>
          <BaseUiTooltip.Popup className={styles.content}>
            <BaseUiTooltip.Arrow className={styles.arrow} />
            {content}
          </BaseUiTooltip.Popup>
        </BaseUiTooltip.Positioner>
      </BaseUiTooltip.Portal>
    </BaseUiTooltip.Root>
  );
}
