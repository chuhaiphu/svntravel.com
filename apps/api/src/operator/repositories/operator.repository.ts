import type { UpdateOperatorProfileRequest } from '@svntravel/contract';

import type { OperatorRecordInput } from '../operator.interface.js';
import type { OperatorPayload } from './operator.payload.js';

export abstract class OperatorRepository {
  abstract findSignInOperatorByEmail(email: string): Promise<OperatorPayload | null>;

  abstract findCurrentOperator(operatorId: string): Promise<OperatorPayload | null>;

  abstract findSuperAdmin(): Promise<OperatorPayload | null>;

  abstract create(operatorRecordInput: OperatorRecordInput): Promise<{ id: string }>;

  abstract updateEmail(operatorId: string, email: string): Promise<void>;

  abstract updateProfile(
    operatorId: string,
    updateOperatorProfileRequest: UpdateOperatorProfileRequest,
  ): Promise<void>;
}
