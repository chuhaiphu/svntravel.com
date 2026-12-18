import { describe, expect, it } from '@jest/globals';

import type { OperatorCredentialRepository } from '#src/auth/repositories/operator-credential.repository.js';
import type { OperatorSessionRepository } from '#src/auth/repositories/operator-session.repository.js';

import type { OperatorRecordInput } from './operator.interface.js';
import { OperatorService } from './operator.service.js';
import type { OperatorRepository } from './repositories/operator.repository.js';

const OPERATOR_ID = 'operator-uuid';
const SUPER_ADMIN_EMAIL = 'superadmin@svntravel.com';

interface ServiceInput {
  existingOperator: { hasLocalCredential: boolean } | null;
}

function createService({ existingOperator }: ServiceInput) {
  const writeList: string[] = [];

  const operatorRepository = {
    findSuperAdmin: () =>
      Promise.resolve(
        existingOperator && { id: OPERATOR_ID, email: 'old@svntravel.com', isSuperAdmin: true },
      ),
    create: (operatorRecordInput: OperatorRecordInput) => {
      writeList.push(
        `create:${operatorRecordInput.email}:${operatorRecordInput.fullName}:${operatorRecordInput.isSuperAdmin}`,
      );
      return Promise.resolve({ id: OPERATOR_ID });
    },
    updateEmail: (operatorId: string, email: string) => {
      writeList.push(`updateEmail:${operatorId}:${email}`);
      return Promise.resolve();
    },
  } as unknown as OperatorRepository;

  const operatorCredentialRepository = {
    findLocalPasswordHash: () =>
      Promise.resolve(
        existingOperator?.hasLocalCredential ? { passwordHash: 'old-hash' } : null,
      ),
    createLocalCredential: (operatorId: string) => {
      writeList.push(`createLocalCredential:${operatorId}`);
      return Promise.resolve();
    },
    updateLocalPasswordHash: (operatorId: string) => {
      writeList.push(`updateLocalPasswordHash:${operatorId}`);
      return Promise.resolve();
    },
  } as unknown as OperatorCredentialRepository;

  const operatorSessionRepository = {
    revokeAllByOperator: (operatorId: string) => {
      writeList.push(`revokeAllByOperator:${operatorId}`);
      return Promise.resolve();
    },
  } as unknown as OperatorSessionRepository;

  const operatorService = new OperatorService(
    operatorRepository,
    operatorCredentialRepository,
    operatorSessionRepository,
    { run: <T>(work: () => Promise<T>) => work() },
  );

  return { operatorService, writeList };
}

const superAdminCredential = { email: SUPER_ADMIN_EMAIL, password: 'super-admin-password' };

describe('OperatorService.resetSuperAdmin', () => {
  it('creates the Super Admin and its local credential when there is none', async () => {
    const { operatorService, writeList } = createService({ existingOperator: null });

    await expect(operatorService.resetSuperAdmin(superAdminCredential)).resolves.toEqual({
      operatorId: OPERATOR_ID,
      isCreated: true,
    });
    expect(writeList).toEqual([
      `create:${SUPER_ADMIN_EMAIL}:null:true`,
      `createLocalCredential:${OPERATOR_ID}`,
    ]);
  });

  it('restores the existing Super Admin: email, new password, signed out', async () => {
    const { operatorService, writeList } = createService({
      existingOperator: { hasLocalCredential: true },
    });

    await expect(operatorService.resetSuperAdmin(superAdminCredential)).resolves.toEqual({
      operatorId: OPERATOR_ID,
      isCreated: false,
    });
    expect(writeList).toEqual([
      `updateEmail:${OPERATOR_ID}:${SUPER_ADMIN_EMAIL}`,
      `updateLocalPasswordHash:${OPERATOR_ID}`,
      `revokeAllByOperator:${OPERATOR_ID}`,
    ]);
  });

  it('gives the existing Super Admin a local credential when it has none', async () => {
    const { operatorService, writeList } = createService({
      existingOperator: { hasLocalCredential: false },
    });

    await operatorService.resetSuperAdmin(superAdminCredential);

    expect(writeList).toContain(`createLocalCredential:${OPERATOR_ID}`);
    expect(writeList).not.toContain(`updateLocalPasswordHash:${OPERATOR_ID}`);
  });
});
