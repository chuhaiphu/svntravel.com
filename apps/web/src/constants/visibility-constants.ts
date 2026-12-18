import { VISIBILITY, type Visibility } from '@svntravel/contract';

import type { BadgeTone } from '@/components/primitive/badge/badge';

export const VisibilityDisplay: Record<Visibility, string> = {
  [VISIBILITY.PUBLIC]: 'Public',
  [VISIBILITY.PRIVATE]: 'Private',
};

export const VisibilityOptions = Object.values(VISIBILITY).map((visibility) => ({
  value: visibility,
  label: VisibilityDisplay[visibility],
}));

export const VisibilityBadgeTone: Record<Visibility, BadgeTone> = {
  [VISIBILITY.PUBLIC]: 'success',
  [VISIBILITY.PRIVATE]: 'neutral',
};
