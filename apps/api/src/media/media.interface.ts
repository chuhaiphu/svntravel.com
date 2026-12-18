import type { MediaFilterRequest } from '@svntravel/contract';

export interface MediaListParam {
  filter: MediaFilterRequest;
}

export interface MediaRecordInput {
  name: string;
  key: string;
  type: string;
  mimeType: string;
  size: number;
  title: string | null;
  description: string | null;
  uploadedByUserId: string | null;
}
