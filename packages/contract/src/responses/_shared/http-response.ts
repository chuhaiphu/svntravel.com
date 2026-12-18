import type { ErrorDetail } from './error-response.js';

export interface HttpResponse<T> {
  statusCode: number;
  message: string;
  data?: T;
  error?: string;
  errorDetail?: ErrorDetail;
}
