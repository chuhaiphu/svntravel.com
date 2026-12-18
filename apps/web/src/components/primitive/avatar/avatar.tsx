'use client';

import { Avatar as BaseUiAvatar } from '@base-ui/react/avatar';

import { Skeleton } from '@/components/primitive/skeleton/skeleton';
import { IMAGE_FALLBACK_DELAY_MS } from '@/constants/image-constants';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './avatar.module.css';

export type AvatarSize = 'sm' | 'md' | 'lg';

const SIZE_CLASS: Record<AvatarSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

export interface AvatarClassNames {
  root?: string;
}

export interface AvatarProps {
  src: string | null;
  name: string;
  size?: AvatarSize;
  classNames?: AvatarClassNames;
}

export function Avatar({ src, name, size = 'md', classNames }: AvatarProps) {
  // Split on any whitespace run and drop empties so trailing/double spaces don't yield blank parts.
  const wordList = name.trim().split(/\s+/).filter(Boolean);
  const firstInitial = wordList.length > 0 ? wordList[0][0] : '';
  // Single word → one initial.
  // Otherwise pair the first word with the last.
  const lastInitial = wordList.length > 1 ? wordList[wordList.length - 1][0] : '';
  const initials = `${firstInitial}${lastInitial}`.toUpperCase();

  return (
    <BaseUiAvatar.Root
      className={generateClassNames(classNames?.root, styles.root, SIZE_CLASS[size])}
    >
      {src && <BaseUiAvatar.Image className={styles.image} src={src} alt={name} />}
      <BaseUiAvatar.Fallback
        delay={src ? IMAGE_FALLBACK_DELAY_MS : 0}
        render={(props, state) =>
          state.imageLoadingStatus === 'loading' ? (
            <span {...props} className={styles.loading}>
              <Skeleton classNames={{ skeleton: styles.skeleton }} />
            </span>
          ) : (
            <span {...props} className={styles.fallback}>
              {initials}
            </span>
          )
        }
      />
    </BaseUiAvatar.Root>
  );
}
