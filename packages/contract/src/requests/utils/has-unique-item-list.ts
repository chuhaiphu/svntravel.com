export const hasUniqueItemList = (itemList: readonly (string | number)[]): boolean =>
  new Set(itemList).size === itemList.length;
