export const BLOCK_POSITION = {
  TOP: 'TOP',
  BOTTOM: 'BOTTOM',
} as const;

export type BlockPosition = (typeof BLOCK_POSITION)[keyof typeof BLOCK_POSITION];
