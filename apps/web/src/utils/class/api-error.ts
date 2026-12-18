export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string | undefined,
    readonly statusCode: number = 520,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
