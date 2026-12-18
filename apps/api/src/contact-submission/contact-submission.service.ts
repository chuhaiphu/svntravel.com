import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  type CreateContactSubmissionRequest,
  type ContactSubmissionFilterRequest,
  type ContactSubmissionResponse,
  type PaginatedResponse,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { CaptchaRejectedException } from '#src/_common/exceptions/captcha.exception.js';
import { ContactSubmissionNotFoundException } from '#src/_common/exceptions/contact-submission.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { CaptchaService } from '#src/captcha/captcha.service.js';
import { NotifierService } from '#src/notifier/notifier.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import { ContactSubmissionRepository } from './repositories/contact-submission.repository.js';

const DEFAULT_PAGE = 1;
const CONTACT_FORM_ACTION = 'contact_form_submit';

@Injectable()
export class ContactSubmissionService {
  constructor(
    private readonly contactSubmissionRepository: ContactSubmissionRepository,
    private readonly userRepository: UserRepository,
    private readonly captchaService: CaptchaService,
    private readonly notifierService: NotifierService,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  async submit(
    createContactSubmissionRequest: CreateContactSubmissionRequest,
    remoteIp: string,
  ): Promise<void> {
    const { captchaToken, ...contactField } = createContactSubmissionRequest;

    const isHuman = await this.captchaService.verifyToken({
      token: captchaToken,
      action: CONTACT_FORM_ACTION,
      remoteIp,
    });
    if (!isHuman) throw new CaptchaRejectedException();

    const contact = await this.contactSubmissionRepository.create({
      ...contactField,
      message: contactField.message ?? null,
    });

    this.notifierService.sendContactNotification({
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      message: contact.message,
    });
  }

  async findAll(
    actor: Actor,
    contactSubmissionFilterRequest: ContactSubmissionFilterRequest,
  ): Promise<PaginatedResponse<ContactSubmissionResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.CONTACT_SUBMISSION,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const page = contactSubmissionFilterRequest.page ?? DEFAULT_PAGE;
    const limit = contactSubmissionFilterRequest.limit ?? PAGE_SIZE_DEFAULT;
    const contactSubmissionListParam = { filter: contactSubmissionFilterRequest };

    const [total, contactList] = await Promise.all([
      this.contactSubmissionRepository.count(contactSubmissionListParam),
      this.contactSubmissionRepository.findAll(contactSubmissionListParam, page, limit),
    ]);

    return { items: contactList, meta: generatePaginationMeta(page, limit, total) };
  }

  async findOne(contactSubmissionId: string, actor: Actor): Promise<ContactSubmissionResponse> {
    const loadedContact =
      await this.contactSubmissionRepository.findDetail(contactSubmissionId);
    if (!loadedContact) throw new ContactSubmissionNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.CONTACT_SUBMISSION,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedContact;
  }

  async remove(contactSubmissionId: string, actor: Actor): Promise<void> {
    const loadedContact =
      await this.contactSubmissionRepository.findDetail(contactSubmissionId);
    if (!loadedContact) throw new ContactSubmissionNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.DELETE,
      PERMISSION_RESOURCE.CONTACT_SUBMISSION,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    await this.contactSubmissionRepository.remove(contactSubmissionId);
  }
}
