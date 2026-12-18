import type {
  ContactSubmissionListParam,
  ContactSubmissionRecordInput,
} from '../contact-submission.interface.js';
import type { ContactSubmissionPayload } from './contact-submission.payload.js';

export abstract class ContactSubmissionRepository {
  abstract count(contactSubmissionListParam: ContactSubmissionListParam): Promise<number>;

  abstract findAll(
    contactSubmissionListParam: ContactSubmissionListParam,
    page: number,
    limit: number,
  ): Promise<ContactSubmissionPayload[]>;

  abstract findDetail(contactSubmissionId: string): Promise<ContactSubmissionPayload | null>;

  abstract create(
    contactSubmissionRecordInput: ContactSubmissionRecordInput,
  ): Promise<ContactSubmissionPayload>;

  abstract remove(contactSubmissionId: string): Promise<void>;
}
