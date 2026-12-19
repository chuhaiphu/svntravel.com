import { Injectable, Logger } from '@nestjs/common';
import {
  ACTOR_KIND,
  MEDIA_TYPE,
  PAGE_SIZE_DEFAULT,
  type MediaFilterRequest,
  type MediaResponse,
  type PaginatedResponse,
  type UpdateMediaRequest,
  type UploadMediaRequest,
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
import { VIOLATION_LIST_LIMIT } from '#src/_common/constants/error.constant.js';
import { EXTENSION_BY_MIME } from '#src/_common/constants/storage.constant.js';
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import {
  MediaInUseException,
  MediaNotFoundException,
} from '#src/_common/exceptions/media.exception.js';
import { UploadFailedException } from '#src/_common/exceptions/storage.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { generateOriginalFileName } from '#src/_common/utils/generator/string-generator/generate-original-file-name.js';
import { generateUniqueCode } from '#src/_common/utils/generator/string-generator/generate-unique-code.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import { ArticleCategoryRepository } from '#src/article/repositories/article-category.repository.js';
import { ArticleRepository } from '#src/article/repositories/article.repository.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { PageRepository } from '#src/page/repositories/page.repository.js';
import { SiteSettingRepository } from '#src/site-setting/repositories/site-setting.repository.js';
import { StorageService } from '#src/storage/storage.service.js';
import { TourCategoryRepository } from '#src/tour/repositories/tour-category.repository.js';
import { TourRepository } from '#src/tour/repositories/tour.repository.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import type { MediaListParam } from './media.interface.js';
import { toMediaResponse } from './media.mapper.js';
import { MediaRepository } from './repositories/media.repository.js';

const DEFAULT_PAGE = 1;

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly pageRepository: PageRepository,
    private readonly articleRepository: ArticleRepository,
    private readonly articleCategoryRepository: ArticleCategoryRepository,
    private readonly tourRepository: TourRepository,
    private readonly tourCategoryRepository: TourCategoryRepository,
    private readonly siteSettingRepository: SiteSettingRepository,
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

  async findAll(
    actor: Actor,
    mediaFilterRequest: MediaFilterRequest,
  ): Promise<PaginatedResponse<MediaResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.MEDIA,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const page = mediaFilterRequest.page ?? DEFAULT_PAGE;
    const limit = mediaFilterRequest.limit ?? PAGE_SIZE_DEFAULT;
    const mediaListParam: MediaListParam = { filter: mediaFilterRequest };

    const [total, mediaList] = await Promise.all([
      this.mediaRepository.count(mediaListParam),
      this.mediaRepository.findAll(mediaListParam, page, limit),
    ]);

    return {
      items: mediaList.map((media) => toMediaResponse(media, this.storageService)),
      meta: generatePaginationMeta(page, limit, total),
    };
  }

  async findOne(mediaId: string, actor: Actor): Promise<MediaResponse> {
    const loadedMedia = await this.mediaRepository.findDetail(mediaId);
    if (!loadedMedia) throw new MediaNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.MEDIA,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return toMediaResponse(loadedMedia, this.storageService);
  }

  async upload(
    actor: Actor,
    file: Express.Multer.File,
    uploadMediaRequest: UploadMediaRequest,
  ): Promise<MediaResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      PERMISSION_RESOURCE.MEDIA,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const storedFileName = `${generateUniqueCode()}.${EXTENSION_BY_MIME[file.mimetype]}`;
    const key = storedFileName;

    try {
      await this.storageService.put(key, file.buffer, file.mimetype);
    } catch {
      throw new UploadFailedException();
    }

    const uploadedByUserId = actor.kind === ACTOR_KIND.USER ? actor.userId : null;
    try {
      const media = await this.mediaRepository.create({
        name: generateOriginalFileName(file.originalname) || storedFileName,
        key,
        type: MEDIA_TYPE.IMAGE,
        mimeType: file.mimetype,
        size: file.size,
        title: uploadMediaRequest.title ?? null,
        description: uploadMediaRequest.description ?? null,
        uploadedByUserId,
      });

      return toMediaResponse(media, this.storageService);
    } catch (error) {
      await this.storageService.delete(key).catch((deleteError: unknown) => {
        this.logger.error(`orphaned object ${key} could not be removed`, deleteError);
      });
      throw error;
    }
  }

  async update(
    mediaId: string,
    actor: Actor,
    updateMediaRequest: UpdateMediaRequest,
  ): Promise<MediaResponse> {
    await this.authorizeMediaWrite(mediaId, actor, PERMISSION_ACTION.UPDATE);

    const media = await this.mediaRepository.update(mediaId, updateMediaRequest);

    return toMediaResponse(media, this.storageService);
  }

  async remove(mediaId: string, actor: Actor): Promise<void> {
    const media = await this.authorizeMediaWrite(mediaId, actor, PERMISSION_ACTION.DELETE);

    await this.assertMediaUnused(media.key);

    await this.mediaRepository.remove(mediaId);
    await this.storageService.delete(media.key);
  }

  private async assertMediaUnused(mediaKey: string): Promise<void> {
    const [
      pageTotal,
      articleTotal,
      articleCategoryTotal,
      tourTotal,
      tourCategoryTotal,
      userTotal,
      siteSettingViolationList,
    ] = await Promise.all([
      this.pageRepository.countByMediaKey(mediaKey),
      this.articleRepository.countByMediaKey(mediaKey),
      this.articleCategoryRepository.countByMediaKey(mediaKey),
      this.tourRepository.countByMediaKey(mediaKey),
      this.tourCategoryRepository.countByMediaKey(mediaKey),
      this.userRepository.countByMediaKey(mediaKey),
      this.siteSettingRepository.findByMediaKey(mediaKey),
    ]);
    const violationTotal =
      pageTotal +
      articleTotal +
      articleCategoryTotal +
      tourTotal +
      tourCategoryTotal +
      userTotal +
      siteSettingViolationList.length;
    if (violationTotal === 0) return;

    const [
      pageViolationList,
      articleViolationList,
      articleCategoryViolationList,
      tourViolationList,
      tourCategoryViolationList,
      userViolationList,
    ] = await Promise.all([
      this.pageRepository.findByMediaKey(mediaKey, VIOLATION_LIST_LIMIT),
      this.articleRepository.findByMediaKey(mediaKey, VIOLATION_LIST_LIMIT),
      this.articleCategoryRepository.findByMediaKey(mediaKey, VIOLATION_LIST_LIMIT),
      this.tourRepository.findByMediaKey(mediaKey, VIOLATION_LIST_LIMIT),
      this.tourCategoryRepository.findByMediaKey(mediaKey, VIOLATION_LIST_LIMIT),
      this.userRepository.findByMediaKey(mediaKey, VIOLATION_LIST_LIMIT),
    ]);
    const violationList = [
      ...pageViolationList,
      ...articleViolationList,
      ...articleCategoryViolationList,
      ...tourViolationList,
      ...tourCategoryViolationList,
      ...userViolationList,
      ...siteSettingViolationList,
    ]
      .sort((first, second) => first.name.localeCompare(second.name))
      .slice(0, VIOLATION_LIST_LIMIT);

    throw new MediaInUseException({ violationList, violationTotal });
  }

  private async authorizeMediaWrite(mediaId: string, actor: Actor, action: PermissionAction) {
    const loadedMedia = await this.mediaRepository.findDetail(mediaId);
    if (!loadedMedia) throw new MediaNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.MEDIA);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedMedia;
  }
}
