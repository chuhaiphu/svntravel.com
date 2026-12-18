export const VERIFICATION_KIND = {
  PASSWORD_RESET_LINK: 'PASSWORD_RESET_LINK',
  EMAIL_CHANGE_OTP: 'EMAIL_CHANGE_OTP',
} as const;

export type VerificationKind = (typeof VERIFICATION_KIND)[keyof typeof VERIFICATION_KIND];
