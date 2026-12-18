import type { TransactionOptions } from './persistence.interface.js';

export abstract class TransactionService {
  abstract run<T>(work: () => Promise<T>, options?: TransactionOptions): Promise<T>;
}
