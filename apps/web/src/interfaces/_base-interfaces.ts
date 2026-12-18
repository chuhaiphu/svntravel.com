import type { ErrorDetail } from '@svntravel/contract';

export type ActionResponse<T> =
  { success: true; data: T } | { success: false; error: string; errorDetail?: ErrorDetail };

export interface SelectionGroup {
  id: string;
  name: string;
  itemList: { id: string; name: string }[];
}
