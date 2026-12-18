import { registerAs } from '@nestjs/config';

const CAPTCHA_DRIVERS = ['turnstile', 'none'] as const;
const TURNSTILE_VAR_NAMES = ['TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY'] as const;

export type CaptchaDriver = (typeof CAPTCHA_DRIVERS)[number];

export interface CaptchaConfig {
  driver: CaptchaDriver;
  turnstile: {
    siteKey: string;
    secretKey: string;
  };
}

const isCaptchaDriver = (value?: string): value is CaptchaDriver =>
  CAPTCHA_DRIVERS.includes(value as CaptchaDriver);

export default registerAs('captcha', (): CaptchaConfig => {
  const driver = process.env.CAPTCHA_DRIVER;

  if (!isCaptchaDriver(driver)) {
    throw new Error(
      `CAPTCHA_DRIVER: expected one of ${CAPTCHA_DRIVERS.join(' | ')}, received "${driver ?? ''}"`,
    );
  }

  if (driver === 'turnstile') {
    const missingVarNameList = TURNSTILE_VAR_NAMES.filter((varName) => !process.env[varName]);
    if (missingVarNameList.length > 0) {
      throw new Error(`CAPTCHA_DRIVER=turnstile requires ${missingVarNameList.join(', ')}`);
    }
  }

  return {
    driver,
    turnstile: {
      siteKey: process.env.TURNSTILE_SITE_KEY!,
      secretKey: process.env.TURNSTILE_SECRET_KEY!,
    },
  };
});
