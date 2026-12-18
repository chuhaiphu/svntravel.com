/**
 * @param siblingCount - How many siblings the node sits among, itself excluded, e.g. `2`.
 * @returns Every position it can take, from `0` to `siblingCount`, e.g. `[0, 1, 2]`.
 *
 * @example
 * generatePositionOptionList(2); // → [0, 1, 2]
 * generatePositionOptionList(0); // → [0]
 */
export function generatePositionOptionList(siblingCount: number): number[] {
  return Array.from({ length: siblingCount + 1 }, (_, index) => index);
}
