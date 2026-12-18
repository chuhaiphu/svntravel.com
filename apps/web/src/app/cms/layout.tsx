import '../global.css';

import type { Metadata } from 'next';

import { CMS_ORIGIN } from '@/constants/app-constants';

import styles from './layout.module.css';

export const metadata: Metadata = {
  metadataBase: new URL(CMS_ORIGIN),
};

export default function CmsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className={styles.root}>{children}</div>
      </body>
    </html>
  );
}
