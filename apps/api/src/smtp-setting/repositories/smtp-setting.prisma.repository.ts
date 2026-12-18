import { Injectable } from '@nestjs/common';

import { SMTP_SETTING_SINGLETON_ID } from '#src/_common/constants/smtp-setting.constant.js';
import type { Prisma } from '#src/persistence/prisma/generated/client.js';
import { PrismaService } from '#src/persistence/prisma/prisma.service.js';

import type { SmtpSettingRecordInput } from '../smtp-setting.interface.js';
import type { MailTransportPayload, SmtpSettingPayload } from './smtp-setting.payload.js';
import { SmtpSettingRepository } from './smtp-setting.repository.js';

const smtpSettingSelect = {
  host: true,
  port: true,
  secure: true,
  username: true,
  passwordCiphertext: true,
  fromName: true,
  fromEmail: true,
  receiveEmail: true,
  updatedAt: true,
} satisfies Prisma.SmtpSettingSelect;

type SmtpSettingRow = Prisma.SmtpSettingGetPayload<{ select: typeof smtpSettingSelect }>;

const toSmtpSettingPayload = ({
  passwordCiphertext,
  updatedAt,
  ...row
}: SmtpSettingRow): SmtpSettingPayload => ({
  ...row,
  hasPassword: passwordCiphertext !== null,
  updatedAt: updatedAt.toISOString(),
});

@Injectable()
export class PrismaSmtpSettingRepository extends SmtpSettingRepository {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async findMailTransport(): Promise<MailTransportPayload | null> {
    return this.prismaService.client.smtpSetting.findUnique({
      where: { id: SMTP_SETTING_SINGLETON_ID },
      select: smtpSettingSelect,
    });
  }

  async findDetail(): Promise<SmtpSettingPayload | null> {
    const row = await this.prismaService.client.smtpSetting.findUnique({
      where: { id: SMTP_SETTING_SINGLETON_ID },
      select: smtpSettingSelect,
    });

    return row ? toSmtpSettingPayload(row) : null;
  }

  async replace(smtpSettingRecordInput: SmtpSettingRecordInput): Promise<SmtpSettingPayload> {
    const row = await this.prismaService.client.smtpSetting.upsert({
      where: { id: SMTP_SETTING_SINGLETON_ID },
      create: { id: SMTP_SETTING_SINGLETON_ID, ...smtpSettingRecordInput },
      update: smtpSettingRecordInput,
      select: smtpSettingSelect,
    });

    return toSmtpSettingPayload(row);
  }
}
