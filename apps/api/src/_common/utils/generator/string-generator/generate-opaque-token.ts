import { randomBytes } from 'node:crypto';

export const generateOpaqueToken = (): string => randomBytes(32).toString('hex');
