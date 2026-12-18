import { registerAs } from '@nestjs/config';

const MAIL_DRIVERS = ['smtp', 'log'] as const;

export type MailDriver = (typeof MAIL_DRIVERS)[number];

export interface NotifierConfig {
  mailDriver: MailDriver;
}

const isMailDriver = (value?: string): value is MailDriver =>
  MAIL_DRIVERS.includes(value as MailDriver);

export default registerAs('notifier', (): NotifierConfig => {
  const isProduction = process.env.NODE_ENV === 'production';
  const mailDriver = process.env.MAIL_DRIVER;

  if (!isMailDriver(mailDriver)) {
    throw new Error(
      `MAIL_DRIVER: expected one of ${MAIL_DRIVERS.join(' | ')}, received "${mailDriver ?? ''}"`,
    );
  }

  if (isProduction && mailDriver === 'log') {
    throw new Error('MAIL_DRIVER: a log driver must never be bound in production');
  }

  return { mailDriver };
});
