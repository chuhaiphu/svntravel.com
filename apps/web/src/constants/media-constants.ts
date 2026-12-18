export const MEDIA_PAGE_SIZE_LIST = [12, 24, 48];

export const DEFAULT_MEDIA_PAGE_SIZE = 48;

export const DEFAULT_MEDIA_PICKER_PAGE_SIZE = 12;

export const MEDIA_PAGE_SIZE_OPTION_LIST = MEDIA_PAGE_SIZE_LIST.map((pageSize) => ({
  value: String(pageSize),
  label: `${pageSize} images`,
}));
