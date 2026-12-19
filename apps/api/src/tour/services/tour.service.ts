import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  VISIBILITY,
  generateSlug,
  type CreateTourRequest,
  type PaginatedResponse,
  type PublicTourFilterRequest,
  type ReplaceTourCategoriesRequest,
  type TourFilterRequest,
  type TourLikeResponse,
  type TourPublicResponse,
  type TourResponse,
  type TourViewResponse,
  type UpdateTourRequest,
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
  TourCategoryNotFoundException,
  TourDiscountPriceInvalidException,
  TourNotFoundException,
  TourSlugTakenException,
} from '#src/_common/exceptions/tour.exception.js';
import { UserNotFoundException } from '#src/_common/exceptions/user.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generateDescendantIdList } from '#src/_common/utils/generator/generate-descendant-id-list.js';
import { generateMediaKeyList } from '#src/_common/utils/generator/generate-media-key-list.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { generateCalendarDate } from '#src/_common/utils/generator/string-generator/generate-calendar-date.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { toMediaKeyField } from '#src/media/media.mapper.js';
import { MediaRepository } from '#src/media/repositories/media.repository.js';
import { UniqueConstraintViolationError } from '#src/persistence/persistence.error.js';
import { TransactionService } from '#src/persistence/transaction.service.js';
import { StorageService } from '#src/storage/storage.service.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import { TourCategoryRepository } from '../repositories/tour-category.repository.js';
import type { TourPayload } from '../repositories/tour.payload.js';
import { TourRepository } from '../repositories/tour.repository.js';
import type { TourListParam } from '../tour.interface.js';
import { toTourPublicResponse, toTourResponse } from '../tour.mapper.js';

const DEFAULT_PAGE = 1;

@Injectable()
export class TourService {
  constructor(
    private readonly tourRepository: TourRepository,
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

  async findPublicList(
    publicTourFilterRequest: PublicTourFilterRequest,
  ): Promise<PaginatedResponse<TourPublicResponse>> {
    const tourPage = await this.listTours({
      filter: {
        ...publicTourFilterRequest,
        sortBy: publicTourFilterRequest.sortBy ?? 'createdAt',
      },
      visibilityLock: VISIBILITY.PUBLIC,
    });

    return {
      ...tourPage,
      items: tourPage.items.map((tour) => toTourPublicResponse(tour, this.storageService)),
    };
  }

  async findPublicDetailBySlug(slug: string): Promise<TourPublicResponse> {
    const tour = await this.tourRepository.findDetailBySlug(slug, VISIBILITY.PUBLIC);
    if (!tour) throw new TourNotFoundException();

    return toTourPublicResponse(tour, this.storageService);
  }

  async findAll(
    actor: Actor,
    tourFilterRequest: TourFilterRequest,
  ): Promise<PaginatedResponse<TourResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.TOUR,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const tourPage = await this.listTours({ filter: tourFilterRequest });

    return {
      ...tourPage,
      items: tourPage.items.map((tour) => toTourResponse(tour, this.storageService)),
    };
  }

  async findOne(tourId: string, actor: Actor): Promise<TourResponse> {
    const loadedTour = await this.tourRepository.findDetail(tourId);
    if (!loadedTour) throw new TourNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.TOUR,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return toTourResponse(loadedTour, this.storageService);
  }

  async create(actor: Actor, createTourRequest: CreateTourRequest): Promise<TourResponse> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.CREATE,
      PERMISSION_RESOURCE.TOUR,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    this.assertDiscountPriceBelowAdultPrice(
      createTourRequest.adultPrice ?? null,
      createTourRequest.discountPrice ?? null,
    );

    const { mainImageUrl, content, ...plainField } = createTourRequest;
    const mediaKeyField = toMediaKeyField({ mainImageUrl, content }, this.storageService);
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const slug =
      createTourRequest.slug ?? (await this.buildAvailableSlug(createTourRequest.title));

    const authorUserId = actor.kind === ACTOR_KIND.USER ? actor.userId : null;
    try {
      const tour = await this.tourRepository.create(
        { ...plainField, ...mediaKeyField, slug },
        authorUserId,
      );

      return toTourResponse(tour, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) {
        throw new TourSlugTakenException();
      }
      throw error;
    }
  }

  async update(
    tourId: string,
    actor: Actor,
    updateTourRequest: UpdateTourRequest,
  ): Promise<TourResponse> {
    const current = await this.authorizeTourWrite(tourId, actor, PERMISSION_ACTION.UPDATE);

    // Example: the stored tour has adultPrice 3500000,
    // and the request sends discountPrice 2990000 alone.
    // The check then compares 2990000 against the stored 3500000.
    const { adultPrice, discountPrice } = updateTourRequest;
    const nextAdultPrice = adultPrice === undefined ? current.adultPrice : adultPrice;
    const nextDiscountPrice =
      discountPrice === undefined ? current.discountPrice : discountPrice;
    this.assertDiscountPriceBelowAdultPrice(nextAdultPrice, nextDiscountPrice);

    const { mainImageUrl, additionalMedia, content, ...plainField } = updateTourRequest;
    const mediaKeyField = toMediaKeyField(
      { mainImageUrl, additionalMedia, content },
      this.storageService,
    );
    const mediaKeyList = generateMediaKeyList(mediaKeyField);
    const existingMediaKeyList = await this.mediaRepository.findExistingKeys(mediaKeyList);
    if (existingMediaKeyList.length !== mediaKeyList.length) throw new MediaNotFoundException();

    const { authorUserId } = updateTourRequest;
    if (authorUserId !== undefined && authorUserId !== current.author?.id) {
      const author = await this.userRepository.findState(authorUserId);
      if (!author) throw new UserNotFoundException();
    }

    try {
      const tour = await this.tourRepository.update(tourId, {
        ...plainField,
        ...mediaKeyField,
      });

      return toTourResponse(tour, this.storageService);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationError) {
        throw new TourSlugTakenException();
      }
      throw error;
    }
  }

  async replaceCategories(
    tourId: string,
    actor: Actor,
    replaceTourCategoriesRequest: ReplaceTourCategoriesRequest,
  ): Promise<TourResponse> {
    await this.authorizeTourWrite(tourId, actor, PERMISSION_ACTION.UPDATE);

    const tourCategoryIdList = [...new Set(replaceTourCategoriesRequest.tourCategoryIdList)];
    const existingIdList =
      await this.tourCategoryRepository.findExistingIds(tourCategoryIdList);

    if (existingIdList.length !== tourCategoryIdList.length) {
      throw new TourCategoryNotFoundException();
    }

    await this.transactionService.run(() =>
      this.tourRepository.replaceCategories(tourId, tourCategoryIdList),
    );

    const replacedTour = await this.findTourOrThrow(tourId);

    return toTourResponse(replacedTour, this.storageService);
  }

  async remove(tourId: string, actor: Actor): Promise<void> {
    await this.authorizeTourWrite(tourId, actor, PERMISSION_ACTION.DELETE);

    await this.tourRepository.remove(tourId);
  }

  async registerView(tourId: string, ipAddress: string): Promise<TourViewResponse> {
    await this.findPublicTourOrThrow(tourId);

    const viewedAt = new Date();
    const viewDate = generateCalendarDate(viewedAt);
    const views = await this.transactionService.run(() =>
      this.tourRepository.createView(tourId, ipAddress, viewedAt, viewDate),
    );

    return { views };
  }

  async findLike(tourId: string, visitorId: string): Promise<TourLikeResponse> {
    const tour = await this.findPublicTourOrThrow(tourId);
    const liked = await this.tourRepository.hasLiked(tourId, visitorId);

    return { liked, likes: tour.likes };
  }

  async like(tourId: string, visitorId: string): Promise<TourLikeResponse> {
    await this.findPublicTourOrThrow(tourId);

    const likes = await this.transactionService.run(() =>
      this.tourRepository.createLike(tourId, visitorId),
    );

    return { liked: true, likes };
  }

  async unlike(tourId: string, visitorId: string): Promise<TourLikeResponse> {
    await this.findPublicTourOrThrow(tourId);

    const likes = await this.transactionService.run(() =>
      this.tourRepository.removeLike(tourId, visitorId),
    );

    return { liked: false, likes };
  }

  // A tour on sale charges adults its discount price,
  // so a discount price needs an adult price above it.
  private assertDiscountPriceBelowAdultPrice(
    adultPrice: number | null,
    discountPrice: number | null,
  ): void {
    if (discountPrice === null) return;

    const isDiscountPriceBelowAdultPrice = adultPrice !== null && discountPrice < adultPrice;
    if (!isDiscountPriceBelowAdultPrice) throw new TourDiscountPriceInvalidException();
  }

  private async findPublicTourOrThrow(tourId: string): Promise<TourPayload> {
    const tour = await this.tourRepository.findDetail(tourId);
    if (!tour || tour.visibility !== VISIBILITY.PUBLIC) {
      throw new TourNotFoundException();
    }

    return tour;
  }

  private async listTours(
    tourListParam: TourListParam,
  ): Promise<PaginatedResponse<TourPayload>> {
    const page = tourListParam.filter.page ?? DEFAULT_PAGE;
    const limit = tourListParam.filter.limit ?? PAGE_SIZE_DEFAULT;
    const scopedTourListParam: TourListParam = {
      ...tourListParam,
      tourCategoryIdList: await this.findTourCategoryIdList(tourListParam.filter),
    };

    const [total, tourList] = await Promise.all([
      this.tourRepository.count(scopedTourListParam),
      this.tourRepository.findAll(scopedTourListParam, page, limit),
    ]);

    return { items: tourList, meta: generatePaginationMeta(page, limit, total) };
  }

  private async findTourCategoryIdList(
    tourFilterRequest: TourFilterRequest,
  ): Promise<string[] | undefined> {
    const { tourCategoryId } = tourFilterRequest;
    if (!tourCategoryId) return undefined;

    const linkList = await this.tourCategoryRepository.findAllLinks();

    return [tourCategoryId, ...generateDescendantIdList(linkList, tourCategoryId)];
  }

  private async buildAvailableSlug(title: string): Promise<string> {
    const baseSlug = generateSlug(title);
    let candidateSlug = baseSlug;

    for (let suffix = 2; await this.tourRepository.isSlugTaken(candidateSlug); suffix += 1) {
      candidateSlug = `${baseSlug}-${suffix}`;
    }

    return candidateSlug;
  }

  private async authorizeTourWrite(
    tourId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<TourPayload> {
    const loadedTour = await this.tourRepository.findDetail(tourId);
    if (!loadedTour) throw new TourNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.TOUR);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedTour;
  }

  private async findTourOrThrow(tourId: string): Promise<TourPayload> {
    const tour = await this.tourRepository.findDetail(tourId);
    if (!tour) throw new TourNotFoundException();

    return tour;
  }
}
