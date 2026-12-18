import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  RESERVED_PAGE_SLUG_SET,
  VISIBILITY,
  generateSlug,
  type CreatePageRequest,
  type PageFilterRequest,
  type PagePublicResponse,
  type PageResponse,
  type PaginatedResponse,
  type PublicPageFilterRequest,
  type UpdatePageRequest,
} from '@svntravel/contract';
import {
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  type PermissionAction,
} from '@svntravel/permission';

import {
  NO_ACCESS,
  SUPER_ADMIN_ACCESS,
  type Access,
} from '#src/_common/constants/access.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  PageSlugTakenException,
  PageNotFoundException,
} from '#src/_common/exceptions/page.exception.js';
import { UserNotFoundException } from '#src/_common/exceptions/user.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateMediaKeyList } from '#src/_common/utils/generator/generate-media-key-list.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { toMediaKeyField } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import type { PageListParam } from './page.interface.js';
import { toPagePublicResponse, toPageResponse } from './page.mapper.js';
import type { PagePayload } from './repositories/page.payload.js';
import { PageRepository } from './repositories/page.repository.js';

const DEFAULT_PAGE = 1;

@Injectable()
export class PageService {
  constructor(
    private readonly pageRepository: PageRepository,
    private readonly mediaRepository: MediaRepository,
    private readonly userRepository: UserRepository,
    private readonly storageService: StorageService,
  ) {}

  private async findAccess(actor: Actor): Promise<Access> {
    if (actor.kind === ACTOR_KIND.OPERATOR) {
      return actor.isSuperAdmin ? SUPER_ADMIN_ACCESS : NO_ACCESS;
    }

    const grantedCellList = await this.userRepository.findGrantedPermissionCells(actor.userId);
    return generateAccess(grantedCellList);
  }

  async findPublicList(
    publicPageFilterRequest: PublicPageFilterRequest,
  ): Promise<PaginatedResponse<PagePublicResponse>> {
    const pagePage = await this.listPages({
      filter: publicPageFilterRequest,
      visibilityLock: VISIBILITY.PUBLIC,
    });

    return {
      ...pagePage,
      items: pagePage.items.map((page) => toPagePublicResponse(page, this.storageService)),
    };
  }

  async findPublicDetailBySlug(slug: string): Promise<PagePublicResponse> {
    const page = await this.pageRepository.findDetailBySlug(slug, VISIBILITY.PUBLIC);
    if (!page) throw new PageNotFoundException();

    return toPagePublicResponse(page, this.storageService);
  }

  async findAll(
    actor: Actor,
    pageFilterRequest: PageFilterRequest,
  ): Promise<PaginatedResponse<PageResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.PAGE,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const pagePage = await this.listPages({ filter: pageFilterRequest });

    return {
      ...pagePage,
      items: pagePage.items.map((page) => toPageResponse(page, this.storageService)),
    };
  }

  async findOne(pageId: string, actor: Actor): Promise<PageResponse> {
    const loadedPage = await this.pageRepository.findDetail(pageId);
    if (!loadedPage) throw new PageNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.PAGE,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return toPageResponse(loadedPage, this.storageService);
  }

  async create(actor: Actor, createPageRequest: CreatePageRequest): Promise<PageResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      PERMISSION_RESOURCE.PAGE,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const { mainImageUrl, content, ...plainField } = createPageRequest;
    const mediaKeyField = toMediaKeyField({ mainImageUrl, content }, this.storageService);
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const slug =
      createPageRequest.slug ?? (await this.buildAvailableSlug(createPageRequest.title));

    const authorUserId = actor.kind === ACTOR_KIND.USER ? actor.userId : null;
    try {
      const page = await this.pageRepository.create(
        { ...plainField, ...mediaKeyField, slug },
        authorUserId,
      );

      return toPageResponse(page, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) throw new PageSlugTakenException();
      throw error;
    }
  }

  async update(
    pageId: string,
    actor: Actor,
    updatePageRequest: UpdatePageRequest,
  ): Promise<PageResponse> {
    const current = await this.authorizePageWrite(pageId, actor, PERMISSION_ACTION.UPDATE);

    const { mainImageUrl, additionalMedia, content, ...plainField } = updatePageRequest;
    const mediaKeyField = toMediaKeyField(
      { mainImageUrl, additionalMedia, content },
      this.storageService,
    );
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const { authorUserId } = updatePageRequest;
    if (authorUserId !== undefined && authorUserId !== current.author?.id) {
      const author = await this.userRepository.findState(authorUserId);
      if (!author) throw new UserNotFoundException();
    }

    try {
      const page = await this.pageRepository.update(pageId, {
        ...plainField,
        ...mediaKeyField,
      });

      return toPageResponse(page, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) throw new PageSlugTakenException();
      throw error;
    }
  }

  async remove(pageId: string, actor: Actor): Promise<void> {
    await this.authorizePageWrite(pageId, actor, PERMISSION_ACTION.DELETE);

    await this.pageRepository.remove(pageId);
  }

  private async buildAvailableSlug(title: string): Promise<string> {
    const baseSlug = generateSlug(title);
    let candidateSlug = baseSlug;

    for (
      let suffix = 2;
      RESERVED_PAGE_SLUG_SET.has(candidateSlug) ||
      (await this.pageRepository.isSlugTaken(candidateSlug));
      suffix += 1
    ) {
      candidateSlug = `${baseSlug}-${suffix}`;
    }

    return candidateSlug;
  }

  private async listPages(
    pageListParam: PageListParam,
  ): Promise<PaginatedResponse<PagePayload>> {
    const page = pageListParam.filter.page ?? DEFAULT_PAGE;
    const limit = pageListParam.filter.limit ?? PAGE_SIZE_DEFAULT;

    const [total, pageList] = await Promise.all([
      this.pageRepository.count(pageListParam),
      this.pageRepository.findAll(pageListParam, page, limit),
    ]);

    return { items: pageList, meta: generatePaginationMeta(page, limit, total) };
  }

  private async authorizePageWrite(
    pageId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<PagePayload> {
    const loadedPage = await this.pageRepository.findDetail(pageId);
    if (!loadedPage) throw new PageNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.PAGE);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedPage;
  }
}
