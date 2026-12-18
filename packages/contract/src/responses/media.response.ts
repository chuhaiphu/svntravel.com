import type { EmbeddedUserResponse } from './user.response.js';
import type { MediaType } from '../constants/media.constant.js';

export interface MediaResponse {
  id: string;
  name: string;
  title: string | null;
  description: string | null;
  url: string;
  type: MediaType;
  mimeType: string;
  size: number | null;
  uploadedBy: Pick<EmbeddedUserResponse, 'id' | 'email' | 'fullName'> | null;
  createdAt: string;
  updatedAt: string;
}
