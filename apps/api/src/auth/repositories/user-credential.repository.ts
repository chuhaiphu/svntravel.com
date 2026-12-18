export abstract class UserCredentialRepository {
  abstract findLocalPasswordHash(
    userId: string,
  ): Promise<{ passwordHash: string | null } | null>;

  abstract createLocalCredential(userId: string, passwordHash: string): Promise<void>;

  abstract updateLocalPasswordHash(userId: string, passwordHash: string): Promise<void>;

  abstract tryUpdateLocalPasswordResetSentAt(
    userId: string,
    lastSentBefore: Date,
  ): Promise<boolean>;
}
