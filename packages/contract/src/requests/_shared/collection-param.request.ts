export type SortOrder = 'asc' | 'desc';

export interface PaginationParam {
  page?: number;
  limit?: number;
}

export interface CollectionParam extends PaginationParam {
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}
