import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  type CreateCustomTourRequestRequest,
  type CustomTourRequestFilterRequest,
  type CustomTourRequestResponse,
  type PaginatedResponse,
  type UpdateCustomTourRequestRequest,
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
import { CaptchaRejectedException } from '#src/_common/exceptions/captcha.exception.js';
import {
  CustomTourRequestDepartureDateTooEarlyException,
  CustomTourRequestNotFoundException,
} from '#src/_common/exceptions/custom-tour-request.exception.js';
import { TourCategoryNotFoundException } from '#src/_common/exceptions/tour.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { generateCalendarDate } from '#src/_common/utils/generator/string-generator/generate-calendar-date.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { CaptchaService } from '#src/captcha/captcha.service.js';
import { NotifierService } from '#src/notifier/notifier.service.js';
import { TourCategoryRepository } from '#src/tour/repositories/tour-category.repository.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import type { CustomTourRequestPayload } from './repositories/custom-tour-request.payload.js';
import { CustomTourRequestRepository } from './repositories/custom-tour-request.repository.js';

const DEFAULT_PAGE = 1;
const CUSTOM_TOUR_REQUEST_FORM_ACTION = 'custom_tour_request_form_submit';

@Injectable()
export class CustomTourRequestService {
  constructor(
    private readonly customTourRequestRepository: CustomTourRequestRepository,
    private readonly tourCategoryRepository: TourCategoryRepository,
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
    createCustomTourRequestRequest: CreateCustomTourRequestRequest,
    remoteIp: string,
  ): Promise<void> {
    const {
      captchaToken,
      departureDate,
      tourCategoryIdList,
      hotelStarRating,
      roomType,
      customerNote,
      ...customTourRequestField
    } = createCustomTourRequestRequest;

    const isHuman = await this.captchaService.verifyToken({
      token: captchaToken,
      action: CUSTOM_TOUR_REQUEST_FORM_ACTION,
      remoteIp,
    });
    if (!isHuman) throw new CaptchaRejectedException();

    // Example: on 18/12/2026 in Vietnam, a departure on 18/12/2026 is refused,
    // and a departure on 19/12/2026 is accepted.
    const todayCalendarDate = generateCalendarDate(new Date());
    const isDepartureDateTooEarly = departureDate <= todayCalendarDate;
    if (isDepartureDateTooEarly) throw new CustomTourRequestDepartureDateTooEarlyException();

    const tourCategoryTitleList = await this.findTourCategoryTitleList(tourCategoryIdList);

    const customTourRequest = await this.customTourRequestRepository.create({
      ...customTourRequestField,
      departureDate,
      tourCategoryTitles: tourCategoryTitleList,
      hotelStarRating: hotelStarRating ?? null,
      roomType: roomType ?? null,
      customerNote: customerNote ?? null,
    });

    this.notifierService.sendCustomTourRequestNotification(customTourRequest);
    this.notifierService.sendCustomTourRequestConfirmation(customTourRequest);
  }

  async findAll(
    actor: Actor,
    customTourRequestFilterRequest: CustomTourRequestFilterRequest,
  ): Promise<PaginatedResponse<CustomTourRequestResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const page = customTourRequestFilterRequest.page ?? DEFAULT_PAGE;
    const limit = customTourRequestFilterRequest.limit ?? PAGE_SIZE_DEFAULT;
    const customTourRequestListParam = { filter: customTourRequestFilterRequest };

    const [total, customTourRequestList] = await Promise.all([
      this.customTourRequestRepository.count(customTourRequestListParam),
      this.customTourRequestRepository.findAll(customTourRequestListParam, page, limit),
    ]);

    return { items: customTourRequestList, meta: generatePaginationMeta(page, limit, total) };
  }

  async findOne(customTourRequestId: string, actor: Actor): Promise<CustomTourRequestResponse> {
    const loadedCustomTourRequest =
      await this.customTourRequestRepository.findDetail(customTourRequestId);
    if (!loadedCustomTourRequest) throw new CustomTourRequestNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedCustomTourRequest;
  }

  async update(
    customTourRequestId: string,
    actor: Actor,
    updateCustomTourRequestRequest: UpdateCustomTourRequestRequest,
  ): Promise<CustomTourRequestResponse> {
    await this.authorizeCustomTourRequestWrite(
      customTourRequestId,
      actor,
      PERMISSION_ACTION.UPDATE,
    );

    return this.customTourRequestRepository.update(
      customTourRequestId,
      updateCustomTourRequestRequest,
    );
  }

  async remove(customTourRequestId: string, actor: Actor): Promise<void> {
    await this.authorizeCustomTourRequestWrite(
      customTourRequestId,
      actor,
      PERMISSION_ACTION.DELETE,
    );

    await this.customTourRequestRepository.remove(customTourRequestId);
  }

  // A request keeps the titles the customer chose, in the order chosen,
  // so renaming or removing a category later leaves the request unchanged.
  private async findTourCategoryTitleList(tourCategoryIdList: string[]): Promise<string[]> {
    if (tourCategoryIdList.length === 0) return [];

    const tourCategoryList = await this.tourCategoryRepository.findAll();
    const tourCategoryTitleByIdMap = new Map(
      tourCategoryList.map((tourCategory) => [tourCategory.id, tourCategory.title]),
    );

    // Example: ['sa-pa-uuid', 'trekking-uuid'] reads ['Sa Pa', 'Trekking'].
    const tourCategoryTitleList: string[] = [];
    for (const tourCategoryId of tourCategoryIdList) {
      const tourCategoryTitle = tourCategoryTitleByIdMap.get(tourCategoryId);
      if (tourCategoryTitle === undefined) throw new TourCategoryNotFoundException();

      tourCategoryTitleList.push(tourCategoryTitle);
    }

    return tourCategoryTitleList;
  }

  private async authorizeCustomTourRequestWrite(
    customTourRequestId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<CustomTourRequestPayload> {
    const loadedCustomTourRequest =
      await this.customTourRequestRepository.findDetail(customTourRequestId);
    if (!loadedCustomTourRequest) throw new CustomTourRequestNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      action,
      PERMISSION_RESOURCE.CUSTOM_TOUR_REQUEST,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedCustomTourRequest;
  }
}
