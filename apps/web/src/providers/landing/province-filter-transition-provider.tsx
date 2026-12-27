'use client';

import {
  createContext,
  useContext,
  useTransition,
  type ReactNode,
  type TransitionStartFunction,
} from 'react';

interface ProvinceFilterTransitionContextType {
  isPending: boolean;
  startTransition: TransitionStartFunction;
}

const ProvinceFilterTransitionContext = createContext<
  ProvinceFilterTransitionContextType | undefined
>(undefined);

/**
 * Holds the pending state of the province filter.
 * The select is in the header and the tours are in the page, so this provider wraps both.
 */
export function ProvinceFilterTransitionProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();

  return (
    <ProvinceFilterTransitionContext.Provider value={{ isPending, startTransition }}>
      {children}
    </ProvinceFilterTransitionContext.Provider>
  );
}

export function useProvinceFilterTransitionContext() {
  const context = useContext(ProvinceFilterTransitionContext);
  if (!context) {
    throw new Error(
      'useProvinceFilterTransitionContext must be used within a ProvinceFilterTransitionProvider',
    );
  }
  return context;
}
