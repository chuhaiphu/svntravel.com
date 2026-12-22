import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  ACTOR_KIND,
  CUSTOM_TOUR_REQUEST_STATUS,
  PAGE_SIZE_DEFAULT,
  PROVINCE,
  type CreateCustomTourRequestRequest,
} from '@svntravel/contract';
import { PERMISSION_ACTION, PERMISSION_RESOURCE } from '@svntravel/permission';

import { CaptchaRejectedException } from '#src/_common/exceptions/captcha.exception.js';
import { CustomTourRequestDepartureDateTooEarlyException } from '#src/_common/exceptions/custom-tour-request.exception.js';
import { TourCategoryNotFoundException } from '#src/_common/exceptions/tour.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import type { CaptchaVerifyInput } from '#src/captcha/captcha.interface.js';
import type { CaptchaService } from '#src/captcha/captcha.service.js';
import type { CustomTourRequestMailContent } from '#src/notifier/notifier.interface.js';
import type { NotifierService } from '#src/notifier/notifier.service.js';
import type { TourCategoryPayload } from '#src/tour/repositories/tour-category.payload.js';
import type { TourCategoryRepository } from '#src/tour/repositories/tour-category.repository.js';
import type { UserRepository } from '#src/user/repositories/user.repository.js';

import type { CustomTourRequestRecordInput } from './custom-tour-request.interface.js';
import { CustomTourRequestService } from './custom-tour-request.service.js';
import type { CustomTourRequestPayload } from './repositories/custom-tour-request.payload.js';
import type { CustomTourRequestRepository } from './repositories/custom-tour-request.repository.js';

const ACTOR: Actor = { kind: ACTOR_KIND.USER, userId: 'actor-uuid' };
const REMOTE_IP = '203.0.113.7';
const CUSTOM_TOUR_REQUEST_ID = 'custom-tour-request-uuid';

// 12:00 on 18/12/2026 in Vietnam.
const NOW = new Date('2026-12-18T05:00:00.000Z');

const buildTourCategory = (tourCategoryId: string, title: string): TourCategoryPayload => ({
  id: tourCategoryId,
  title,
  slug: tourCategoryId,
  position: 0,
  content: null,
  parentId: null,
  mainImageKey: null,
  additionalMedia: {},
  homePosition: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

const TOUR_CATEGORY_LIST = [
  buildTourCategory('northern-vietnam-uuid', 'Northern Vietnam'),
  buildTourCategory('trekking-uuid', 'Trekking'),
];

const CUSTOM_TOUR_REQUEST: CreateCustomTourRequestRequest = {
  departureDate: '2027-01-15',
  returnDate: '2027-01-20',
  adultCount: 2,
  childCount: 1,
  provinces: [PROVINCE.LAO_CAI],
  tourCategoryIdList: ['trekking-uuid', 'northern-vietnam-uuid'],
  customerName: 'Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 20 7946 0958',
  captchaToken: 'captcha-token',
};

const buildCustomTourRequest = (
  customTourRequestInput: CustomTourRequestRecordInput,
): CustomTourRequestPayload => ({
  ...customTourRequestInput,
  id: CUSTOM_TOUR_REQUEST_ID,
  status: CUSTOM_TOUR_REQUEST_STATUS.PENDING,
  staffNote: null,
  createdAt: NOW.toISOString(),
  updatedAt: NOW.toISOString(),
});

const STORED_CUSTOM_TOUR_REQUEST = buildCustomTourRequest({
  departureDate: '2027-01-15',
  returnDate: '2027-01-20',
  adultCount: 2,
  childCount: 1,
  provinces: [PROVINCE.LAO_CAI],
  tourCategoryTitles: ['Trekking'],
  hotelStarRating: null,
  roomType: null,
  customerName: 'Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 20 7946 0958',
  customerNote: null,
});

function createService(isHuman = true) {
  const captchaInputList: CaptchaVerifyInput[] = [];
  const customTourRequestInputList: CustomTourRequestRecordInput[] = [];
  const updateInputList: unknown[] = [];
  const notifiedDepartureDateList: string[] = [];
  const confirmedEmailList: string[] = [];
  const removedIdList: string[] = [];

  const customTourRequestRepository = {
    create: (customTourRequestInput: CustomTourRequestRecordInput) => {
      customTourRequestInputList.push(customTourRequestInput);
      return Promise.resolve(buildCustomTourRequest(customTourRequestInput));
    },
    count: () => Promise.resolve(1),
    findAll: () => Promise.resolve([STORED_CUSTOM_TOUR_REQUEST]),
    findDetail: (customTourRequestId: string) =>
      Promise.resolve(
        customTourRequestId === STORED_CUSTOM_TOUR_REQUEST.id
          ? STORED_CUSTOM_TOUR_REQUEST
          : null,
      ),
    update: (_customTourRequestId: string, updateInput: Partial<CustomTourRequestPayload>) => {
      updateInputList.push(updateInput);
      return Promise.resolve({ ...STORED_CUSTOM_TOUR_REQUEST, ...updateInput });
    },
    remove: (customTourRequestId: string) => {
      removedIdList.push(customTourRequestId);
      return Promise.resolve();
    },
  } as unknown as CustomTourRequestRepository;

  const captchaService = {
    verifyToken: (captchaVerifyInput: CaptchaVerifyInput) => {
      captchaInputList.push(captchaVerifyInput);
      return Promise.resolve(isHuman);
    },
  } as unknown as CaptchaService;

  const notifierService = {
    sendCustomTourRequestNotification: (customTourRequest: CustomTourRequestMailContent) => {
      notifiedDepartureDateList.push(customTourRequest.departureDate);
    },
    sendCustomTourRequestConfirmation: (customTourRequest: CustomTourRequestMailContent) => {
      confirmedEmailList.push(customTourRequest.customerEmail);
    },
  } as unknown as NotifierService;

  const customTourRequestService = new CustomTourRequestService(
    customTourRequestRepository,
    { findAll: () => Promise.resolve(TOUR_CATEGORY_LIST) } as unknown as TourCategoryRepository,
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
    customTourRequestService,
    captchaInputList,
    customTourRequestInputList,
    updateInputList,
    notifiedDepartureDateList,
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

describe('CustomTourRequestService.submit — a valid request', () => {
  it('checks the captcha, keeps the chosen category titles in order, and emails both sides', async () => {
    const {
      customTourRequestService,
      captchaInputList,
      customTourRequestInputList,
      notifiedDepartureDateList,
      confirmedEmailList,
    } = createService();

    await customTourRequestService.submit(CUSTOM_TOUR_REQUEST, REMOTE_IP);

    expect(captchaInputList).toEqual([
      {
        token: 'captcha-token',
        action: 'custom_tour_request_form_submit',
        remoteIp: REMOTE_IP,
      },
    ]);
    expect(customTourRequestInputList).toEqual([
      {
        departureDate: '2027-01-15',
        returnDate: '2027-01-20',
        adultCount: 2,
        childCount: 1,
        provinces: [PROVINCE.LAO_CAI],
        tourCategoryTitles: ['Trekking', 'Northern Vietnam'],
        hotelStarRating: null,
        roomType: null,
        customerName: 'Emma Wilson',
        customerEmail: 'emma@example.com',
        customerPhone: '+44 20 7946 0958',
        customerNote: null,
      },
    ]);
    expect(notifiedDepartureDateList).toEqual(['2027-01-15']);
    expect(confirmedEmailList).toEqual(['emma@example.com']);
  });

  it('stores no category title when the customer chose none', async () => {
    const { customTourRequestService, customTourRequestInputList } = createService();

    await customTourRequestService.submit(
      { ...CUSTOM_TOUR_REQUEST, tourCategoryIdList: [] },
      REMOTE_IP,
    );

    expect(customTourRequestInputList[0].tourCategoryTitles).toEqual([]);
  });
});

describe('CustomTourRequestService.submit — a refused request stores nothing and sends no email', () => {
  it('answers CAPTCHA_REJECTED when the captcha refuses', async () => {
    const { customTourRequestService, customTourRequestInputList, notifiedDepartureDateList } =
      createService(false);

    await expect(
      customTourRequestService.submit(CUSTOM_TOUR_REQUEST, REMOTE_IP),
    ).rejects.toBeInstanceOf(CaptchaRejectedException);
    expect(customTourRequestInputList).toEqual([]);
    expect(notifiedDepartureDateList).toEqual([]);
  });

  it.each(['2026-12-18', '2026-12-17'])(
    'answers CUSTOM_TOUR_REQUEST_DEPARTURE_DATE_TOO_EARLY for a departure on %s, on or before today',
    async (departureDate) => {
      const { customTourRequestService, customTourRequestInputList } = createService();

      await expect(
        customTourRequestService.submit({ ...CUSTOM_TOUR_REQUEST, departureDate }, REMOTE_IP),
      ).rejects.toBeInstanceOf(CustomTourRequestDepartureDateTooEarlyException);
      expect(customTourRequestInputList).toEqual([]);
    },
  );

  it('answers TOUR_CATEGORY_NOT_FOUND for a category id that no category has', async () => {
    const { customTourRequestService, customTourRequestInputList } = createService();

    await expect(
      customTourRequestService.submit(
        { ...CUSTOM_TOUR_REQUEST, tourCategoryIdList: ['trekking-uuid', 'removed-uuid'] },
        REMOTE_IP,
      ),
    ).rejects.toBeInstanceOf(TourCategoryNotFoundException);
    expect(customTourRequestInputList).toEqual([]);
  });
});

describe('CustomTourRequestService.findAll', () => {
  it('returns the custom tour requests and the page count', async () => {
    const { customTourRequestService } = createService();

    await expect(customTourRequestService.findAll(ACTOR, {})).resolves.toEqual({
      items: [STORED_CUSTOM_TOUR_REQUEST],
      meta: { page: 1, limit: PAGE_SIZE_DEFAULT, total: 1, totalPages: 1 },
    });
  });
});

describe('CustomTourRequestService.findOne', () => {
  it('returns the custom tour request', async () => {
    const { customTourRequestService } = createService();

    await expect(
      customTourRequestService.findOne(CUSTOM_TOUR_REQUEST_ID, ACTOR),
    ).resolves.toEqual(STORED_CUSTOM_TOUR_REQUEST);
  });
});

describe('CustomTourRequestService.update', () => {
  it('writes the status and the staff note', async () => {
    const { customTourRequestService, updateInputList } = createService();

    const customTourRequest = await customTourRequestService.update(
      CUSTOM_TOUR_REQUEST_ID,
      ACTOR,
      { status: CUSTOM_TOUR_REQUEST_STATUS.CONFIRMED, staffNote: 'Sent a 6-day itinerary' },
    );

    expect(updateInputList).toEqual([
      { status: CUSTOM_TOUR_REQUEST_STATUS.CONFIRMED, staffNote: 'Sent a 6-day itinerary' },
    ]);
    expect(customTourRequest.status).toBe(CUSTOM_TOUR_REQUEST_STATUS.CONFIRMED);
  });
});

describe('CustomTourRequestService.remove', () => {
  it('removes the custom tour request', async () => {
    const { customTourRequestService, removedIdList } = createService();

    await customTourRequestService.remove(CUSTOM_TOUR_REQUEST_ID, ACTOR);

    expect(removedIdList).toEqual([CUSTOM_TOUR_REQUEST_ID]);
  });
});
