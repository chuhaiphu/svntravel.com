import { draftMode } from 'next/headers';
import { connection } from 'next/server';
import type { ReactNode } from 'react';

import { MaintenanceScreen } from '@/components/landing/landing-layout/maintenance-screen/maintenance-screen';
import { PreviewEyebrow } from '@/components/landing/landing-layout/preview-eyebrow/preview-eyebrow';

interface MaintenanceGateProps {
  children: ReactNode;
}

export async function MaintenanceGate({ children }: MaintenanceGateProps) {
  await connection();

  const { isEnabled } = await draftMode();
  if (!isEnabled) return <MaintenanceScreen />;

  return (
    <>
      <PreviewEyebrow />
      {children}
    </>
  );
}
