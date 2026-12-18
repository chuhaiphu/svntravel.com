const ITEM_OR_CONTROL_SELECTOR = 'li, a[href], button';

/**
 * @param areaElement - the element whose empty area takes the press, e.g. the `<td>` of 28/10.
 * @param clickTarget - the element the press landed on, e.g. an appointment chip's `<button>`.
 * @returns `true` when `clickTarget` sits inside `areaElement` in the DOM and inside no `li`, link
 *   or button, e.g. `false` for the chip's button.
 *
 * @example
 * isEmptyAreaClick(dayCell, dayCell);
 * // → true   the press landed on the cell itself
 *
 * isEmptyAreaClick(dayCell, chipButton);
 * // → false  the chip's button opens its own dialog
 *
 * isEmptyAreaClick(dayCell, popoverButton);
 * // → false  a portal popover sits outside the cell in the DOM
 */
export function isEmptyAreaClick(areaElement: Element, clickTarget: EventTarget): boolean {
  const isInsideArea = clickTarget instanceof Node && areaElement.contains(clickTarget);
  const isFromItemOrControl =
    clickTarget instanceof Element && clickTarget.closest(ITEM_OR_CONTROL_SELECTOR) !== null;

  return isInsideArea && !isFromItemOrControl;
}
