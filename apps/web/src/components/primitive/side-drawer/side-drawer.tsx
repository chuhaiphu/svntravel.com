'use client';

import { Drawer } from '@base-ui/react/drawer';
import type { ReactElement, ReactNode } from 'react';
import { LuX } from 'react-icons/lu';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './side-drawer.module.css';

export type SideDrawerSide = 'left' | 'right';

type SideDrawerHeading =
  { title: string; renderHeader?: never } | { title?: never; renderHeader: () => ReactNode };

export interface SideDrawerClassNames {
  backdrop?: string;
  popup?: string;
  header?: string;
  title?: string;
  close?: string;
  closeIcon?: string;
  body?: string;
}

type SideDrawerProps = SideDrawerHeading & {
  side: SideDrawerSide;
  open: boolean;
  onOpenChange: (open: boolean, eventDetails: Drawer.Root.ChangeEventDetails) => void;
  renderTrigger: () => ReactElement;
  closeLabel: string;
  classNames?: SideDrawerClassNames;
  children: ReactNode;
};

export function SideDrawer({
  side,
  open,
  onOpenChange,
  title,
  renderHeader,
  renderTrigger,
  closeLabel,
  classNames,
  children,
}: SideDrawerProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection={side}>
      <Drawer.Trigger render={renderTrigger()} />

      <Drawer.Portal>
        <Drawer.Backdrop
          className={generateClassNames(classNames?.backdrop, styles.backdrop)}
        />
        <Drawer.Viewport className={styles.viewport}>
          <Drawer.Popup className={generateClassNames(classNames?.popup, styles.popup)}>
            <Drawer.Content className={styles.content}>
              <div className={generateClassNames(classNames?.header, styles.header)}>
                <Drawer.Title className={generateClassNames(classNames?.title, styles.title)}>
                  {renderHeader ? renderHeader() : title}
                </Drawer.Title>
                <Drawer.Close
                  className={generateClassNames(classNames?.close, styles.close)}
                  aria-label={closeLabel}
                >
                  <LuX
                    className={generateClassNames(classNames?.closeIcon, styles.closeIcon)}
                    aria-hidden
                  />
                </Drawer.Close>
              </div>

              <div className={generateClassNames(classNames?.body, styles.body)}>
                {children}
              </div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
