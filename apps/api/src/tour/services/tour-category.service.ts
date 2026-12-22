import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  VISIBILITY,
  generateSlug,
  type CreateTourCategoryRequest,
  type TourCategoryResponse,
  type UpdateTourCategoryRequest,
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
import { AccessDeniedException } from '#src/_common/exceptions/access.exception.js';
import { MediaNotFoundException } from '#src/_common/exceptions/media.exception.js';
import {
  TourCategoryCycleException,
  TourCategoryHasChildrenException,
  TourCategoryNotFoundException,
  TourCategorySlugTakenException,
} from '#src/_common/exceptions/tour.exception.js';
import { calculateTourCount } from '#src/_common/utils/calculator/calculate-tour-count.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateAncestorIdList } from '#src/_common/utils/generator/generate-ancestor-id-list.js';
import { generateMediaKeyList } from '#src/_common/utils/generator/generate-media-key-list.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { toMediaKeyField } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import type { TourCategoryPayload } from '../repositories/tour-category.payload.js';
import { TourCategoryRepository } from '../repositories/tour-category.repository.js';
import { toTourCategoryResponse } from '../tour.mapper.js';

@Injectable()
export class TourCategoryService {
  constructor(
    private readonly tourCategoryRepository: TourCategoryRepository,
    private readonly transactionService: TransactionService,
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

  async findPublicList(): Promise<TourCategoryResponse[]> {
    const [tourCategoryList, tourLinkList] = await Promise.all([
      this.tourCategoryRepository.findAll(),
      this.tourCategoryRepository.findAllTourLinks(VISIBILITY.PUBLIC),
    ]);

    return tourCategoryList.map((tourCategory) => {
      const tourCount = calculateTourCount(tourCategoryList, tourLinkList, tourCategory.id);

      return toTourCategoryResponse(tourCategory, tourCount, this.storageService);
    });
  }

  async findPublicDetailBySlug(slug: string): Promise<TourCategoryResponse> {
    const tourCategory = await this.tourCategoryRepository.findDetailBySlug(slug);
    if (!tourCategory) throw new TourCategoryNotFoundException();

    const tourCount = await this.findTourCount(tourCategory.id);

    return toTourCategoryResponse(tourCategory, tourCount, this.storageService);
  }

  async create(
    actor: Actor,
    createTourCategoryRequest: CreateTourCategoryRequest,
  ): Promise<TourCategoryResponse> {
    const { parentId, position } = createTourCategoryRequest;

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      PERMISSION_RESOURCE.TOUR,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const targetParentId = parentId ?? null;

    if (targetParentId) {
      const parent = await this.tourCategoryRepository.findDetail(targetParentId);
      if (!parent) throw new TourCategoryNotFoundException();
    }

    const { mainImageUrl, content, ...plainField } = createTourCategoryRequest;
    const mediaKeyField = toMediaKeyField({ mainImageUrl, content }, this.storageService);
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const slug =
      createTourCategoryRequest.slug ??
      (await this.buildAvailableSlug(createTourCategoryRequest.title));

    try {
      const tourCategory = await this.transactionService.run(async () => {
        const greatest = await this.tourCategoryRepository.findMaxPosition(targetParentId);
        const ceiling = greatest + 1;
        const targetPosition = Math.min(position ?? ceiling, ceiling);

        const created = await this.tourCategoryRepository.create(
          { ...plainField, ...mediaKeyField, slug },
          targetParentId,
          ceiling,
        );
        if (targetPosition === ceiling) return created;

        await this.tourCategoryRepository.move(created.id, targetParentId, targetPosition);

        const placed = await this.tourCategoryRepository.findDetail(created.id);
        if (!placed) throw new TourCategoryNotFoundException();

        return placed;
      });

      // A new category has no tour and no sub-category.
      return toTourCategoryResponse(tourCategory, 0, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) {
        throw new TourCategorySlugTakenException();
      }
      throw error;
    }
  }

  async update(
    tourCategoryId: string,
    actor: Actor,
    updateTourCategoryRequest: UpdateTourCategoryRequest,
  ): Promise<TourCategoryResponse> {
    const current = await this.authorizeTourCategoryWrite(
      tourCategoryId,
      actor,
      PERMISSION_ACTION.UPDATE,
    );

    const { parentId, position, mainImageUrl, additionalMedia, content, ...plainField } =
      updateTourCategoryRequest;
    const mediaKeyField = toMediaKeyField(
      { mainImageUrl, additionalMedia, content },
      this.storageService,
    );
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();
    const nextParentId = parentId === undefined ? current.parentId : parentId;
    const isMoving =
      nextParentId !== current.parentId ||
      (position !== undefined && position !== current.position);

    if (isMoving && nextParentId) {
      await this.assertNoCycle(tourCategoryId, nextParentId);
    }

    try {
      const tourCategory = await this.transactionService.run(async () => {
        if (isMoving) {
          const isSameParent = nextParentId === current.parentId;
          const greatest = await this.tourCategoryRepository.findMaxPosition(nextParentId);
          const ceiling = isSameParent ? greatest : greatest + 1;
          const targetPosition = Math.min(position ?? ceiling, ceiling);

          await this.tourCategoryRepository.move(tourCategoryId, nextParentId, targetPosition);
        }

        return await this.tourCategoryRepository.update(tourCategoryId, {
          ...plainField,
          ...mediaKeyField,
        });
      });
      const tourCount = await this.findTourCount(tourCategoryId);

      return toTourCategoryResponse(tourCategory, tourCount, this.storageService);
    } catch (error) {
      if (
        error instanceof UniqueConstraintViolationError &&
        updateTourCategoryRequest.slug !== undefined
      ) {
        throw new TourCategorySlugTakenException();
      }
      throw error;
    }
  }

  async remove(tourCategoryId: string, actor: Actor): Promise<void> {
    await this.authorizeTourCategoryWrite(tourCategoryId, actor, PERMISSION_ACTION.DELETE);

    const violationTotal = await this.tourCategoryRepository.countChildren(tourCategoryId);
    if (violationTotal > 0) {
      const violationList = await this.tourCategoryRepository.findChildren(
        tourCategoryId,
        VIOLATION_LIST_LIMIT,
      );
      throw new TourCategoryHasChildrenException({ violationList, violationTotal });
    }

    await this.transactionService.run(() => this.tourCategoryRepository.remove(tourCategoryId));
  }

  private async findTourCount(tourCategoryId: string): Promise<number> {
    const [linkList, tourLinkList] = await Promise.all([
      this.tourCategoryRepository.findAllLinks(),
      this.tourCategoryRepository.findAllTourLinks(VISIBILITY.PUBLIC),
    ]);

    return calculateTourCount(linkList, tourLinkList, tourCategoryId);
  }

  private async buildAvailableSlug(title: string): Promise<string> {
    const baseSlug = generateSlug(title);
    let candidateSlug = baseSlug;

    for (
      let suffix = 2;
      await this.tourCategoryRepository.isSlugTaken(candidateSlug);
      suffix += 1
    ) {
      candidateSlug = `${baseSlug}-${suffix}`;
    }

    return candidateSlug;
  }

  private async assertNoCycle(tourCategoryId: string, nextParentId: string): Promise<void> {
    if (nextParentId === tourCategoryId) throw new TourCategoryCycleException();

    const linkList = await this.tourCategoryRepository.findAllLinks();
    if (generateAncestorIdList(linkList, nextParentId).includes(tourCategoryId)) {
      throw new TourCategoryCycleException();
    }

    if (!linkList.some((link) => link.id === nextParentId)) {
      throw new TourCategoryNotFoundException();
    }
  }

  private async authorizeTourCategoryWrite(
    tourCategoryId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<TourCategoryPayload> {
    const loadedTourCategory = await this.tourCategoryRepository.findDetail(tourCategoryId);
    if (!loadedTourCategory) throw new TourCategoryNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.TOUR);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedTourCategory;
  }
}
