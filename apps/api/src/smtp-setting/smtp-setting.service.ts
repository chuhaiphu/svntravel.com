import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  ACTOR_KIND,
  type ReplaceSmtpSettingRequest,
  type SmtpSettingResponse,
  type SmtpTestResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateSecretCiphertext } from '#src/_common/utils/generator/string-generator/generate-secret-ciphertext.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { NotifierService } from '#src/notifier/notifier.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import { SmtpSettingRepository } from './repositories/smtp-setting.repository.js';
import smtpSettingConfig from './smtp-setting.config.js';
import type { SmtpSettingRecordInput } from './smtp-setting.interface.js';

@Injectable()
export class SmtpSettingService {
  constructor(
    private readonly smtpSettingRepository: SmtpSettingRepository,
    private readonly userRepository: UserRepository,
    private readonly notifierService: NotifierService,
    @Inject(smtpSettingConfig.KEY)
    private readonly smtpSettingConf: ConfigType<typeof smtpSettingConfig>,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  async find(actor: Actor): Promise<SmtpSettingResponse | null> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.SMTP_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return this.smtpSettingRepository.findDetail();
  }

  async replace(
    actor: Actor,
    replaceSmtpSettingRequest: ReplaceSmtpSettingRequest,
  ): Promise<SmtpSettingResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.SMTP_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const { password, ...plainField } = replaceSmtpSettingRequest;
    const smtpSettingRecordInput: SmtpSettingRecordInput = password
      ? {
          ...plainField,
          passwordCiphertext: generateSecretCiphertext(
            password,
            this.smtpSettingConf.passwordEncryptionKey,
          ),
        }
      : plainField;

    return this.smtpSettingRepository.replace(smtpSettingRecordInput);
  }

  async sendTest(actor: Actor, email: string): Promise<SmtpTestResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.UPDATE,
      PERMISSION_RESOURCE.SMTP_SETTING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const outcome = await this.notifierService.sendSmtpTest(email);

    return outcome.delivered
      ? { delivered: true, reason: null }
      : { delivered: false, reason: outcome.reason };
  }
}
