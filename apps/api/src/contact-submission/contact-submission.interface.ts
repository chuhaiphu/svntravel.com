import type { ContactSubmissionFilterRequest } from '@svntravel/contract';

export interface ContactSubmissionListParam {
  filter: ContactSubmissionFilterRequest;
}

export interface ContactSubmissionRecordInput {
  name: string;
  email: string;
  phone: string;
  message: string | null;
}
