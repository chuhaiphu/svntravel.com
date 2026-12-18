import { BLOCK_POSITION, type BlockPosition } from '@svntravel/contract';

export const BlockPositionDisplay: Record<BlockPosition, string> = {
  [BLOCK_POSITION.TOP]: 'Top',
  [BLOCK_POSITION.BOTTOM]: 'Bottom',
};

export const BlockPositionOptions = Object.values(BLOCK_POSITION).map((position) => ({
  value: position,
  label: BlockPositionDisplay[position],
}));
