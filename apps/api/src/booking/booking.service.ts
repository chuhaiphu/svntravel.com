import { Injectable } from '@nestjs/common';
import {
  ACTOR_KIND,
  PAGE_SIZE_DEFAULT,
  VISIBILITY,
  type BookingFilterRequest,
  type BookingResponse,
  type CreateBookingRequest,
  type PaginatedResponse,
  type UpdateBookingRequest,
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
import {
  BookingChildrenNotAllowedException,
  BookingDepartureDateTooEarlyException,
  BookingNotFoundException,
} from '#src/_common/exceptions/booking.exception.js';
import { CaptchaRejectedException } from '#src/_common/exceptions/captcha.exception.js';
import {
  TourNotBookableException,
  TourNotFoundException,
} from '#src/_common/exceptions/tour.exception.js';
import { generateAccess } from '#src/_common/utils/generator/generate-access.js';
import { generatePaginationMeta } from '#src/_common/utils/generator/generate-pagination-meta.js';
import { generateCalendarDate } from '#src/_common/utils/generator/string-generator/generate-calendar-date.js';
import { isSiteActionAllowed } from '#src/_common/utils/predicate/is-site-action-allowed.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { CaptchaService } from '#src/captcha/captcha.service.js';
import { NotifierService } from '#src/notifier/notifier.service.js';
import { TourRepository } from '#src/tour/repositories/tour.repository.js';
import { UserRepository } from '#src/user/repositories/user.repository.js';

import { toBookingResponse } from './booking.mapper.js';
import type { BookingPayload } from './repositories/booking.payload.js';
import { BookingRepository } from './repositories/booking.repository.js';

const DEFAULT_PAGE = 1;
const BOOKING_FORM_ACTION = 'booking_form_submit';

@Injectable()
export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly tourRepository: TourRepository,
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

  async submit(createBookingRequest: CreateBookingRequest, remoteIp: string): Promise<void> {
    const { captchaToken, tourId, departureDate, childCount, customerNote, ...bookingField } =
      createBookingRequest;

    const isHuman = await this.captchaService.verifyToken({
      token: captchaToken,
      action: BOOKING_FORM_ACTION,
      remoteIp,
    });
    if (!isHuman) throw new CaptchaRejectedException();

    const tour = await this.tourRepository.findDetail(tourId);
    if (!tour) throw new TourNotFoundException();

    const { adultPrice, discountPrice, childPrice } = tour;
    const isTourBookable = tour.visibility === VISIBILITY.PUBLIC && adultPrice !== null;
    if (!isTourBookable) throw new TourNotBookableException();

    // Example: on 18/12/2026 in Vietnam, a departure on 18/12/2026 is refused,
    // and a departure on 19/12/2026 is accepted.
    const todayCalendarDate = generateCalendarDate(new Date());
    const isDepartureDateTooEarly = departureDate <= todayCalendarDate;
    if (isDepartureDateTooEarly) throw new BookingDepartureDateTooEarlyException();

    // A child price of 0 means children travel free,
    // so only a tour with no child price refuses children.
    const hasChildren = childCount > 0;
    const hasChildPrice = childPrice !== null;
    if (hasChildren && !hasChildPrice) throw new BookingChildrenNotAllowedException();

    // Example: adultPrice 3500000 with discountPrice 2990000 stores adultUnitPrice 2990000.
    const adultUnitPrice = discountPrice ?? adultPrice;

    const booking = await this.bookingRepository.create({
      ...bookingField,
      tourId,
      tourTitle: tour.title,
      departureDate,
      childCount,
      adultUnitPrice,
      childUnitPrice: childPrice,
      customerNote: customerNote ?? null,
    });

    const bookingResponse = toBookingResponse(booking);
    this.notifierService.sendBookingNotification(bookingResponse);
    this.notifierService.sendBookingConfirmation(bookingResponse);
  }

  async findAll(
    actor: Actor,
    bookingFilterRequest: BookingFilterRequest,
  ): Promise<PaginatedResponse<BookingResponse>> {
    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.BOOKING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    const page = bookingFilterRequest.page ?? DEFAULT_PAGE;
    const limit = bookingFilterRequest.limit ?? PAGE_SIZE_DEFAULT;
    const bookingListParam = { filter: bookingFilterRequest };

    const [total, bookingList] = await Promise.all([
      this.bookingRepository.count(bookingListParam),
      this.bookingRepository.findAll(bookingListParam, page, limit),
    ]);

    return {
      items: bookingList.map(toBookingResponse),
      meta: generatePaginationMeta(page, limit, total),
    };
  }

  async findOne(bookingId: string, actor: Actor): Promise<BookingResponse> {
    const loadedBooking = await this.bookingRepository.findDetail(bookingId);
    if (!loadedBooking) throw new BookingNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(
      access,
      PERMISSION_ACTION.READ,
      PERMISSION_RESOURCE.BOOKING,
    );
    if (!isActionAllowed) throw new AccessDeniedException();

    return toBookingResponse(loadedBooking);
  }

  async update(
    bookingId: string,
    actor: Actor,
    updateBookingRequest: UpdateBookingRequest,
  ): Promise<BookingResponse> {
    await this.authorizeBookingWrite(bookingId, actor, PERMISSION_ACTION.UPDATE);

    const booking = await this.bookingRepository.update(bookingId, updateBookingRequest);

    return toBookingResponse(booking);
  }

  async remove(bookingId: string, actor: Actor): Promise<void> {
    await this.authorizeBookingWrite(bookingId, actor, PERMISSION_ACTION.DELETE);

    await this.bookingRepository.remove(bookingId);
  }

  private async authorizeBookingWrite(
    bookingId: string,
    actor: Actor,
    action: PermissionAction,
  ): Promise<BookingPayload> {
    const loadedBooking = await this.bookingRepository.findDetail(bookingId);
    if (!loadedBooking) throw new BookingNotFoundException();

    const access = await this.findAccess(actor);
    const isActionAllowed = isSiteActionAllowed(access, action, PERMISSION_RESOURCE.BOOKING);
    if (!isActionAllowed) throw new AccessDeniedException();

    return loadedBooking;
  }
}
