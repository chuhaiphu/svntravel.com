import { ACTOR_KIND } from '@svntravel/contract';
import type { ReactNode } from 'react';
import { ImShield } from 'react-icons/im';

import { logoutActionPrivate } from '@/actions/auth-actions';
import { getCurrentActorApiPrivate } from '@/apis/actor-apis';
import { Toast } from '@/components/primitive/toast/toast';
import { CurrentActorProvider } from '@/providers/cms/current-actor-provider';
import { ToastProvider } from '@/providers/toast-provider';
import { generateApiError } from '@/utils/generator/generate-api-error';

import styles from './cms-app-layout-content.module.css';
import { CmsAppShell } from './cms-app-shell';
import { Header } from './header/header';
import { NavigationDrawer } from './navigation-drawer/navigation-drawer';
import { Sidebar } from './sidebar/sidebar';

export async function CmsAppLayoutContent({ children }: { children: ReactNode }) {
  const actorResponse = await getCurrentActorApiPrivate();
  if (!actorResponse.data) throw generateApiError(actorResponse);

  const isOperator = actorResponse.data.kind === ACTOR_KIND.OPERATOR;
  const brand = (
    <>
      SVN Travel
      {isOperator && (
        <ImShield className={styles.operatorShield} role="img" aria-label="Operator" />
      )}
    </>
  );

  return (
    <CurrentActorProvider initialActor={actorResponse.data} onLogout={logoutActionPrivate}>
      <ToastProvider>
        <CmsAppShell
          sidebar={<Sidebar brand={brand} />}
          header={<Header navigationDrawer={<NavigationDrawer brand={brand} />} />}
        >
          {children}
        </CmsAppShell>
        <Toast closeLabel="Close" />
      </ToastProvider>
    </CurrentActorProvider>
  );
}
