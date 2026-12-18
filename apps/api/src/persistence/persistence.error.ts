export class UniqueConstraintViolationError extends Error {
  constructor() {
    super('Unique constraint violated');
  }
}
