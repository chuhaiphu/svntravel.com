import { Injectable } from '@nestjs/common';
import { genSalt, hash } from 'bcrypt';

import { PASSWORD_SALT_ROUNDS } from '#src/_common/constants/auth.constant.js';
import { OperatorCredentialRepository } from '#src/auth/repositories/operator-credential.repository.js';
import { OperatorSessionRepository } from '#src/auth/repositories/operator-session.repository.js';
import { TransactionService } from '#src/persistence/transaction.service.js';

import type { SuperAdminCredential, SuperAdminResetOutcome } from './operator.interface.js';
import { OperatorRepository } from './repositories/operator.repository.js';

@Injectable()
export class OperatorService {
  constructor(
    private readonly operatorRepository: OperatorRepository,
    private readonly operatorCredentialRepository: OperatorCredentialRepository,
    private readonly operatorSessionRepository: OperatorSessionRepository,
    private readonly transactionService: TransactionService,
  ) {}

  async resetSuperAdmin(
    superAdminCredential: SuperAdminCredential,
  ): Promise<SuperAdminResetOutcome> {
    const passwordHash = await hash(
      superAdminCredential.password,
      await genSalt(PASSWORD_SALT_ROUNDS),
    );
    const existingOperator = await this.operatorRepository.findSuperAdmin();

    if (!existingOperator) {
      const createdOperatorId = await this.transactionService.run(async () => {
        const createdOperator = await this.operatorRepository.create({
          email: superAdminCredential.email,
          fullName: null,
          isSuperAdmin: true,
        });
        await this.operatorCredentialRepository.createLocalCredential(
          createdOperator.id,
          passwordHash,
        );
        return createdOperator.id;
      });

      return { operatorId: createdOperatorId, isCreated: true };
    }

    const existingCredential = await this.operatorCredentialRepository.findLocalPasswordHash(
      existingOperator.id,
    );

    await this.transactionService.run(async () => {
      await this.operatorRepository.updateEmail(
        existingOperator.id,
        superAdminCredential.email,
      );
      if (existingCredential) {
        await this.operatorCredentialRepository.updateLocalPasswordHash(
          existingOperator.id,
          passwordHash,
        );
      } else {
        await this.operatorCredentialRepository.createLocalCredential(
          existingOperator.id,
          passwordHash,
        );
      }
      await this.operatorSessionRepository.revokeAllByOperator(existingOperator.id);
    });

    return { operatorId: existingOperator.id, isCreated: false };
  }
}
