import { Module } from '@nestjs/common';

import { AuthRepositoryModule } from '#src/auth/repositories/auth-repository.module.js';
import { PersistenceModule } from '#src/persistence/persistence.module.js';

import { OperatorService } from './operator.service.js';
import { OperatorRepositoryModule } from './repositories/operator-repository.module.js';

@Module({
  imports: [OperatorRepositoryModule, AuthRepositoryModule, PersistenceModule],
  providers: [OperatorService],
})
export class OperatorModule {}
