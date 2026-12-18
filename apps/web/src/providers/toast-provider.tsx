'use client';

import { Toast as BaseUiToast } from '@base-ui/react/toast';
import { createContext, useContext, useState, type ReactNode } from 'react';

const TOAST_ID = 'toast';

export type ToastVariant = 'default' | 'success' | 'error';

export interface ToastOptions {
  title?: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastContextType {
  showToast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toastManager] = useState(() => BaseUiToast.createToastManager());

  const showToast = ({ title, description, variant = 'default' }: ToastOptions) => {
    toastManager.add({ id: TOAST_ID, title, description, type: variant });
  };

  return (
    <BaseUiToast.Provider toastManager={toastManager} timeout={3000}>
      <ToastContext.Provider value={{ showToast }}>{children}</ToastContext.Provider>
    </BaseUiToast.Provider>
  );
}

export function useToastContext() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToastContext must be used within a ToastProvider');
  }
  return context;
}
