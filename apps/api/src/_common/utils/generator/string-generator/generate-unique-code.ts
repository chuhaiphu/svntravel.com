import { randomBytes } from 'node:crypto';

export const generateUniqueCode = (): string => randomBytes(8).toString('hex');
