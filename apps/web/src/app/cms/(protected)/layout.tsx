import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';

import { AppShellSkeleton } from '@/components/cms/app-layout/app-shell-skeleton/app-shell-skeleton';
import { CmsAppLayoutContent } from '@/components/cms/app-layout/cms-app-layout-content';
import { CMS_TITLE } from '@/constants/app-constants';

export const metadata: Metadata = {
  title: CMS_TITLE,
};

interface CmsAppLayoutProps {
  children: ReactNode;
}

export default function CmsAppLayout({ children }: CmsAppLayoutProps) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <CmsAppLayoutContent>{children}</CmsAppLayoutContent>
    </Suspense>
  );
}
