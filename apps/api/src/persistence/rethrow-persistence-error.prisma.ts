import { UniqueConstraintViolationError } from './persistence.error.js';
import { Prisma } from './prisma/generated/client.js';

const UNIQUE_CONSTRAINT_ERROR_CODE = 'P2002';

export const rethrowPersistenceError = (error: unknown) => {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_ERROR_CODE
  ) {
    throw new UniqueConstraintViolationError();
  }

  throw error;
};
