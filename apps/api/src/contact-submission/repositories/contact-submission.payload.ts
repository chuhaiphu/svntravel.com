export interface ContactSubmissionPayload {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  createdAt: string;
}
