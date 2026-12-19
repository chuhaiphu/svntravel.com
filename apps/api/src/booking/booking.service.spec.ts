import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  ACTOR_KIND,
  BOOKING_STATUS,
  PAGE_SIZE_DEFAULT,
  VISIBILITY,
  type CreateBookingRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import {
  BookingChildrenNotAllowedException,
  BookingDepartureDateTooEarlyException,
} from '#src/_common/exceptions/booking.exception.js';
import { CaptchaRejectedException } from '#src/_common/exceptions/captcha.exception.js';
import {
  TourNotBookableException,
  TourNotFoundException,
} from '#src/_common/exceptions/tour.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { CaptchaVerifyInput } from '#src/captcha/captcha.interface.js';
import type { CaptchaService } from '#src/captcha/captcha.service.js';
import type { BookingMailContent } from '#src/notifier/notifier.interface.js';
import type { NotifierService } from '#src/notifier/notifier.service.js';
import type { TourPayload } from '#src/tour/repositories/tour.payload.js';
import type { TourRepository } from '#src/tour/repositories/tour.repository.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import type { BookingRecordInput } from './booking.interface.js';
import { BookingService } from './booking.service.js';
import type { BookingPayload } from './repositories/booking.payload.js';
import type { BookingRepository } from './repositories/booking.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const REMOTE_IP = '203.0.113.7';
const TOUR_ID = 'tour-uuid';
const BOOKING_ID = 'booking-uuid';

// 12:00 on 18/12/2026 in Vietnam, the day of the worked example in the plan.
const NOW = new Date('2026-12-18T05:00:00.000Z');

const buildTour = (tourField: Partial<TourPayload> = {}): TourPayload => ({
  id: TOUR_ID,
  title: 'Sa Pa Trekking',
  slug: 'sa-pa-trekking',
  mainImageKey: null,
  additionalMedia: {},
  visibility: VISIBILITY.PUBLIC,
  views: 0,
  likes: 0,
  content: null,
  provinces: [],
  durationDays: 3,
  adultPrice: 3_500_000,
  discountPrice: 2_990_000,
  childPrice: 2_000_000,
  homePosition: null,
  author: null,
  categories: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...tourField,
});

const BOOKING_REQUEST: CreateBookingRequest = {
  tourId: TOUR_ID,
  departureDate: '2027-01-15',
  adultCount: 2,
  childCount: 1,
  customerName: 'Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 20 7946 0958',
  captchaToken: 'captcha-token',
};

const buildBooking = (bookingInput: BookingRecordInput): BookingPayload => ({
  ...bookingInput,
  id: BOOKING_ID,
  status: BOOKING_STATUS.PENDING,
  staffNote: null,
  createdAt: NOW.toISOString(),
  updatedAt: NOW.toISOString(),
});

const STORED_BOOKING = buildBooking({
  tourId: TOUR_ID,
  tourTitle: 'Sa Pa Trekking',
  departureDate: '2027-01-15',
  adultCount: 2,
  childCount: 1,
  adultUnitPrice: 2_990_000,
  childUnitPrice: 2_000_000,
  customerName: 'Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 20 7946 0958',
  customerNote: null,
});

interface ServiceOption {
  storedTour?: TourPayload | null;
  isHuman?: boolean;
}

function createService({ storedTour = buildTour(), isHuman = true }: ServiceOption = {}) {
  const captchaInputList: CaptchaVerifyInput[] = [];
  const bookingInputList: BookingRecordInput[] = [];
  const updateInputList: unknown[] = [];
  const notifiedTotalPriceList: number[] = [];
  const confirmedEmailList: string[] = [];
  const removedIdList: string[] = [];

  const bookingRepository = {
    create: (bookingInput: BookingRecordInput) => {
      bookingInputList.push(bookingInput);
      return Promise.resolve(buildBooking(bookingInput));
    },
    count: () => Promise.resolve(1),
    findAll: () => Promise.resolve([STORED_BOOKING]),
    findDetail: (bookingId: string) =>
      Promise.resolve(bookingId === STORED_BOOKING.id ? STORED_BOOKING : null),
    update: (_bookingId: string, updateInput: Partial<BookingPayload>) => {
      updateInputList.push(updateInput);
      return Promise.resolve({ ...STORED_BOOKING, ...updateInput });
    },
    remove: (bookingId: string) => {
      removedIdList.push(bookingId);
      return Promise.resolve();
    },
  } as unknown as BookingRepository;

  const captchaService = {
    verifyToken: (captchaVerifyInput: CaptchaVerifyInput) => {
      captchaInputList.push(captchaVerifyInput);
      return Promise.resolve(isHuman);
    },
  } as unknown as CaptchaService;

  const notifierService = {
    sendBookingNotification: (booking: BookingMailContent) => {
      notifiedTotalPriceList.push(booking.totalPrice);
    },
    sendBookingConfirmation: (booking: BookingMailContent) => {
      confirmedEmailList.push(booking.customerEmail);
    },
  } as unknown as NotifierService;

  const bookingService = new BookingService(
    bookingRepository,
    { findDetail: () => Promise.resolve(storedTour) } as unknown as TourRepository,
    {
      findGrantedPermissionCells: () =>
        Promise.resolve([
          { action: PERMISSION_ACTION.MANAGE, resource: PERMISSION_RESOURCE.ALL },
        ]),
    } as unknown as UserRepository,
    captchaService,
    notifierService,
  );

  return {
    bookingService,
    captchaInputList,
    bookingInputList,
    updateInputList,
    notifiedTotalPriceList,
    confirmedEmailList,
    removedIdList,
  };
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('BookingService.submit — a valid booking', () => {
  it('checks the captcha, copies the tour title and the unit prices, and emails both sides', async () => {
    const {
      bookingService,
      captchaInputList,
      bookingInputList,
      notifiedTotalPriceList,
      confirmedEmailList,
    } = createService();

    await bookingService.submit(BOOKING_REQUEST, REMOTE_IP);

    expect(captchaInputList).toEqual([
      { token: 'captcha-token', action: 'booking_form_submit', remoteIp: REMOTE_IP },
    ]);
    expect(bookingInputList).toEqual([
      {
        tourId: TOUR_ID,
        tourTitle: 'Sa Pa Trekking',
        departureDate: '2027-01-15',
        adultCount: 2,
        childCount: 1,
        adultUnitPrice: 2_990_000,
        childUnitPrice: 2_000_000,
        customerName: 'Emma Wilson',
        customerEmail: 'emma@example.com',
        customerPhone: '+44 20 7946 0958',
        customerNote: null,
      },
    ]);
    expect(notifiedTotalPriceList).toEqual([7_980_000]);
    expect(confirmedEmailList).toEqual(['emma@example.com']);
  });

  it('charges adults the adult price when the tour has no discount price', async () => {
    const { bookingService, bookingInputList } = createService({
      storedTour: buildTour({ discountPrice: null }),
    });

    await bookingService.submit(BOOKING_REQUEST, REMOTE_IP);

    expect(bookingInputList[0].adultUnitPrice).toBe(3_500_000);
  });

  it('takes children free of charge on a tour whose child price is 0', async () => {
    const { bookingService, bookingInputList, notifiedTotalPriceList } = createService({
      storedTour: buildTour({ childPrice: 0 }),
    });

    await bookingService.submit({ ...BOOKING_REQUEST, childCount: 2 }, REMOTE_IP);

    expect(bookingInputList[0].childUnitPrice).toBe(0);
    expect(notifiedTotalPriceList).toEqual([5_980_000]);
  });

  it('takes adults only on a tour with no child price, and stores no child price', async () => {
    const { bookingService, bookingInputList } = createService({
      storedTour: buildTour({ childPrice: null }),
    });

    await bookingService.submit({ ...BOOKING_REQUEST, childCount: 0 }, REMOTE_IP);

    expect(bookingInputList[0].childUnitPrice).toBeNull();
  });

  it('takes a departure on the next day', async () => {
    const { bookingService, bookingInputList } = createService();

    await bookingService.submit({ ...BOOKING_REQUEST, departureDate: '2026-12-19' }, REMOTE_IP);

    expect(bookingInputList).toHaveLength(1);
  });
});

describe('BookingService.submit — a refused booking stores nothing and sends no email', () => {
  it('answers CAPTCHA_REJECTED when the captcha refuses', async () => {
    const { bookingService, bookingInputList, notifiedTotalPriceList } = createService({
      isHuman: false,
    });

    await expect(bookingService.submit(BOOKING_REQUEST, REMOTE_IP)).rejects.toBeInstanceOf(
      CaptchaRejectedException,
    );
    expect(bookingInputList).toEqual([]);
    expect(notifiedTotalPriceList).toEqual([]);
  });

  it('answers TOUR_NOT_FOUND for a tour id that no tour has', async () => {
    const { bookingService, bookingInputList } = createService({ storedTour: null });

    await expect(bookingService.submit(BOOKING_REQUEST, REMOTE_IP)).rejects.toBeInstanceOf(
      TourNotFoundException,
    );
    expect(bookingInputList).toEqual([]);
  });

  it.each([
    ['a private tour', buildTour({ visibility: VISIBILITY.PRIVATE })],
    ['a tour with no adult price', buildTour({ adultPrice: null, discountPrice: null })],
  ])('answers TOUR_NOT_BOOKABLE for %s', async (_tourLabel, storedTour) => {
    const { bookingService, bookingInputList } = createService({ storedTour });

    await expect(bookingService.submit(BOOKING_REQUEST, REMOTE_IP)).rejects.toBeInstanceOf(
      TourNotBookableException,
    );
    expect(bookingInputList).toEqual([]);
  });

  it.each(['2026-12-18', '2026-12-17'])(
    'answers BOOKING_DEPARTURE_DATE_TOO_EARLY for a departure on %s, on or before today',
    async (departureDate) => {
      const { bookingService, bookingInputList } = createService();

      await expect(
        bookingService.submit({ ...BOOKING_REQUEST, departureDate }, REMOTE_IP),
      ).rejects.toBeInstanceOf(BookingDepartureDateTooEarlyException);
      expect(bookingInputList).toEqual([]);
    },
  );

  it('answers BOOKING_CHILDREN_NOT_ALLOWED for children on a tour with no child price', async () => {
    const { bookingService, bookingInputList } = createService({
      storedTour: buildTour({ childPrice: null }),
    });

    await expect(bookingService.submit(BOOKING_REQUEST, REMOTE_IP)).rejects.toBeInstanceOf(
      BookingChildrenNotAllowedException,
    );
    expect(bookingInputList).toEqual([]);
  });
});

describe('BookingService.findAll', () => {
  it('returns the bookings with their total prices and the page count', async () => {
    const { bookingService } = createService();

    await expect(bookingService.findAll(ACTOR, {})).resolves.toEqual({
      items: [{ ...STORED_BOOKING, totalPrice: 7_980_000 }],
      meta: { page: 1, limit: PAGE_SIZE_DEFAULT, total: 1, totalPages: 1 },
    });
  });
});

describe('BookingService.findOne', () => {
  it('returns the booking with its total price', async () => {
    const { bookingService } = createService();

    await expect(bookingService.findOne(BOOKING_ID, ACTOR)).resolves.toEqual({
      ...STORED_BOOKING,
      totalPrice: 7_980_000,
    });
  });
});

describe('BookingService.update', () => {
  it('writes the status and the staff note, and answers the total of the stored unit prices', async () => {
    const { bookingService, updateInputList } = createService();

    const booking = await bookingService.update(BOOKING_ID, ACTOR, {
      status: BOOKING_STATUS.CONFIRMED,
      staffNote: 'Deposit received by bank transfer',
    });

    expect(updateInputList).toEqual([
      { status: BOOKING_STATUS.CONFIRMED, staffNote: 'Deposit received by bank transfer' },
    ]);
    expect(booking).toMatchObject({ status: BOOKING_STATUS.CONFIRMED, totalPrice: 7_980_000 });
  });
});

describe('BookingService.remove', () => {
  it('removes the booking', async () => {
    const { bookingService, removedIdList } = createService();

    await bookingService.remove(BOOKING_ID, ACTOR);

    expect(removedIdList).toEqual([BOOKING_ID]);
  });
});
