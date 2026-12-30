'use client';

import { Dialog as BaseUiDialog } from '@base-ui/react/dialog';
import type { ReactElement, ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { LuX } from 'react-icons/lu';

import { VinaupLogoIcon } from '@/components/primitive/icon/vinaup-logo-icon';
import { Loader } from '@/components/primitive/loader/loader';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './dialog.module.css';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl' | 'full';
export type DialogTone = 'brand' | 'danger';

const SIZE_CLASS: Record<DialogSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
  xl: styles.xl,
  xxl: styles.xxl,
  xxxl: styles.xxxl,
  full: styles.full,
};

const TONE_CLASS: Record<DialogTone, string> = {
  brand: styles.headerIcon,
  danger: styles.headerIconDanger,
};

export interface DialogHeaderProps {
  icon: IconType;
  title: string;
  tone?: DialogTone;
}

// The standard header content: the verb's glyph, then the title it belongs to.
export function DialogHeader({ icon: Icon, title, tone = 'brand' }: DialogHeaderProps) {
  return (
    <>
      <Icon className={TONE_CLASS[tone]} aria-hidden />
      {title}
    </>
  );
}

export type DialogHandle = BaseUiDialog.Handle<unknown>;

export const createDialogHandle = (): DialogHandle => BaseUiDialog.createHandle();

interface DialogTriggerProps {
  handle: DialogHandle;
  id: string;
  render: ReactElement;
}

export function DialogTrigger({ handle, id, render }: DialogTriggerProps) {
  return <BaseUiDialog.Trigger handle={handle} id={id} render={render} />;
}

// The heading names the dialog for assistive tech, so exactly one of these is required.
type DialogHeading =
  { title: string; renderHeader?: never } | { title?: never; renderHeader: () => ReactNode };

type DialogTriggerSource =
  | { renderTrigger?: () => ReactElement; handle?: never; triggerId?: never }
  | { handle: DialogHandle; triggerId: string | null; renderTrigger?: never };

type DialogProps = DialogHeading &
  DialogTriggerSource & {
    open: boolean;
    onOpenChange: (open: boolean, eventDetails: BaseUiDialog.Root.ChangeEventDetails) => void;
    onOpenChangeComplete?: (open: boolean) => void;
    description?: string;
    // The action row pinned at the bottom (e.g. Cancel / Save).
    // Omit for a dialog with no actions.
    renderFooter?: () => ReactNode;
    // The dialog body.
    children: ReactNode;
    // True while the dialog reads the data of its body.
    // A Loader then takes the place of the body.
    isLoading?: boolean;
    size?: DialogSize;
    // True while the dialog saves.
    // The dialog stays open until the server answers, so the user always reads a refusal.
    // Its body is inert until then, so no field changes while its value is being saved.
    isLocked?: boolean;
  };

export function Dialog({
  open,
  onOpenChange,
  onOpenChangeComplete,
  title,
  renderHeader,
  description,
  renderTrigger,
  handle,
  triggerId,
  renderFooter,
  children,
  size = 'sm',
  isLoading = false,
  isLocked = false,
}: DialogProps) {
  function handleOpenChange(
    isNextOpen: boolean,
    eventDetails: BaseUiDialog.Root.ChangeEventDetails,
  ) {
    if (isLocked && !isNextOpen) {
      eventDetails.cancel();
      return;
    }

    onOpenChange(isNextOpen, eventDetails);
  }

  return (
    <BaseUiDialog.Root
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      handle={handle}
      triggerId={triggerId}
    >
      {renderTrigger && <BaseUiDialog.Trigger render={renderTrigger()} />}

      <BaseUiDialog.Portal>
        <BaseUiDialog.Backdrop className={styles.overlay} />
        <BaseUiDialog.Popup className={generateClassNames(styles.content, SIZE_CLASS[size])}>
          <BaseUiDialog.Close className={styles.close} disabled={isLocked} aria-label="Close">
            <LuX aria-hidden />
          </BaseUiDialog.Close>

          <div className={styles.header}>
            <BaseUiDialog.Title className={styles.title}>
              {renderHeader ? renderHeader() : title}
            </BaseUiDialog.Title>
            {description && (
              <BaseUiDialog.Description className={styles.description}>
                {description}
              </BaseUiDialog.Description>
            )}
          </div>

          <div aria-busy={isLoading} inert={isLocked} className={styles.body}>
            {isLoading ? (
              <div className={styles.loading}>
                <Loader size="md" mark={<VinaupLogoIcon />} />
              </div>
            ) : (
              children
            )}
          </div>

          {renderFooter && <div className={styles.footer}>{renderFooter()}</div>}
        </BaseUiDialog.Popup>
      </BaseUiDialog.Portal>
    </BaseUiDialog.Root>
  );
}
