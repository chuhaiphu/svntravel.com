import type { MediaType } from '@svntravel/contract';

import type { AuthorPayload } from '#src/user/repositories/user.payload.js';

export interface MediaPayload {
  id: string;
  name: string;
  title: string | null;
  description: string | null;
  key: string;
  type: MediaType;
  mimeType: string;
  size: number | null;
  uploadedBy: AuthorPayload | null;
  createdAt: string;
  updatedAt: string;
}
