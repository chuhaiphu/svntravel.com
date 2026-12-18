import Link from 'next/link';

import { VinaupLogoIcon } from '@/components/cms/_shared/vinaup-logo-icon/vinaup-logo-icon';

import styles from './app-version.module.css';

const version = process.env.NEXT_PUBLIC_VERSION;

const versionLabel = version ? `VinaUp ${version}` : 'VinaUp';

export function AppVersion() {
  return (
    <div className={styles.root}>
      <Link
        href="https://vinaup.net"
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
      >
        {versionLabel}
      </Link>
      <VinaupLogoIcon className={styles.logo} />
    </div>
  );
}
