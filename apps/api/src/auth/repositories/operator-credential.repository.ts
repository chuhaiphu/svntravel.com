export abstract class OperatorCredentialRepository {
  abstract findLocalPasswordHash(
    operatorId: string,
  ): Promise<{ passwordHash: string | null } | null>;

  abstract createLocalCredential(operatorId: string, passwordHash: string): Promise<void>;

  abstract updateLocalPasswordHash(operatorId: string, passwordHash: string): Promise<void>;
}
