'use client';

import type { CurrentActorResponse } from '@svntravel/contract';
import type {
  PermissionActionExcludingManage,
  PermissionResourceExcludingAll,
} from '@svntravel/permission';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, type ReactNode } from 'react';

import type { ActionResponse } from '@/interfaces/_base-interfaces';
import { isPermissionGranted } from '@/utils/predicate/is-permission-granted';

interface CurrentActorContextType {
  getActor: () => CurrentActorResponse | null;
  can: (
    action: PermissionActionExcludingManage,
    resource: PermissionResourceExcludingAll,
  ) => boolean;
  logout: () => Promise<ActionResponse<void>>;
}

interface CurrentActorProviderProps {
  children: ReactNode;
  initialActor: CurrentActorResponse;
  onLogout: () => Promise<ActionResponse<void>>;
}

const CurrentActorContext = createContext<CurrentActorContextType | null>(null);

export function CurrentActorProvider({
  children,
  initialActor,
  onLogout,
}: CurrentActorProviderProps) {
  const router = useRouter();

  const actor = initialActor;

  const can = useCallback(
    (action: PermissionActionExcludingManage, resource: PermissionResourceExcludingAll) =>
      isPermissionGranted(actor.ability.permissions, action, resource),
    [actor.ability.permissions],
  );

  const logout = async () => {
    const response = await onLogout();
    if (response.success) {
      window.localStorage.setItem('ONLOGOUT_EVENT', Date.now().toString());
      router.replace('/login' as Route);
    }

    return response;
  };

  useEffect(() => {
    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === 'ONLOGOUT_EVENT') router.replace('/login' as Route);
    };
    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, [router]);

  return (
    <CurrentActorContext value={{ getActor: () => actor, can, logout }}>
      {children}
    </CurrentActorContext>
  );
}

export function useCurrentActorContext() {
  const context = useContext(CurrentActorContext);
  if (!context)
    throw new Error('useCurrentActorContext must be used within a CurrentActorProvider');
  return context;
}
