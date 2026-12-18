'use client';

import { Toast as BaseUiToast } from '@base-ui/react/toast';
import type { IconType } from 'react-icons';
import { FiAlertCircle, FiCheckCircle, FiX } from 'react-icons/fi';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './toast.module.css';

interface ToastProps {
  closeLabel: string;
}

export function Toast({ closeLabel }: ToastProps) {
  const { toasts } = BaseUiToast.useToastManager();

  return (
    <BaseUiToast.Portal>
      <BaseUiToast.Viewport className={styles.viewport}>
        {toasts.map((toast) => {
          const { title, description, type: variant = 'default' } = toast;
          let Icon: IconType | null = null;
          if (variant === 'success') Icon = FiCheckCircle;
          else if (variant === 'error') Icon = FiAlertCircle;

          return (
            <BaseUiToast.Root
              key={toast.id}
              toast={toast}
              swipeDirection="up"
              className={generateClassNames(styles.root, styles[variant])}
            >
              <div className={styles.wrapper}>
                {Icon && (
                  <div className={styles.iconWrapper}>
                    <Icon
                      className={generateClassNames(styles.icon, styles[`icon_${variant}`])}
                    />
                  </div>
                )}
                <div className={styles.content}>
                  {title && (
                    <BaseUiToast.Title className={styles.title}>{title}</BaseUiToast.Title>
                  )}
                  {description && (
                    <BaseUiToast.Description className={styles.description}>
                      {description}
                    </BaseUiToast.Description>
                  )}
                </div>
              </div>
              <BaseUiToast.Close className={styles.close} aria-label={closeLabel}>
                <FiX aria-hidden="true" />
              </BaseUiToast.Close>
            </BaseUiToast.Root>
          );
        })}
      </BaseUiToast.Viewport>
    </BaseUiToast.Portal>
  );
}
