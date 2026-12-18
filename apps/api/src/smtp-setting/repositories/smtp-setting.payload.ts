export interface MailTransportPayload {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  passwordCiphertext: string | null;
  fromName: string;
  fromEmail: string;
  receiveEmail: string | null;
  updatedAt: Date;
}

export interface SmtpSettingPayload {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  hasPassword: boolean;
  fromName: string;
  fromEmail: string;
  receiveEmail: string | null;
  updatedAt: string;
}
