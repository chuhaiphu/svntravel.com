import type { ErrorResource } from '../../constants/error.constant.js';

export interface ErrorViolation {
  resource: ErrorResource;
  id: string;
  name: string;
}

export interface ErrorDetail {
  violationList: ErrorViolation[];
  violationTotal: number;
}
