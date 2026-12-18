export interface OperatorRecordInput {
  email: string;
  fullName: string | null;
  isSuperAdmin: boolean;
}

export interface SuperAdminCredential {
  email: string;
  password: string;
}

export interface SuperAdminResetOutcome {
  operatorId: string;
  isCreated: boolean;
}
