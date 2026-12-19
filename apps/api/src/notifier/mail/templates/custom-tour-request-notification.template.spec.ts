import { describe, expect, it } from '@jest/globals';
import { PROVINCE, ROOM_TYPE } from '@svntravel/contract';

import { renderCustomTourRequestNotification } from './custom-tour-request-notification.template.js';
import type { CustomTourRequestMailContent } from '../../notifier.interface.js';

// Each text value starts with its own tag, so a test can tell which value was escaped.
const CUSTOM_TOUR_REQUEST: CustomTourRequestMailContent = {
  departureDate: '2027-01-15',
  returnDate: '2027-01-20',
  adultCount: 2,
  childCount: 1,
  provinces: [PROVINCE.LAO_CAI, PROVINCE.HA_NOI],
  tourCategoryTitles: ['<x-category>Trekking', 'Northern Vietnam'],
  hotelStarRating: 4,
  roomType: ROOM_TYPE.DELUXE,
  customerName: '<x-name>Nguyễn Thị Mai',
  customerEmail: '<x-email>mai@gmail.com',
  customerPhone: '<x-phone>0909 123 456',
  customerNote: '<x-note>Vegetarian meals',
};

describe('renderCustomTourRequestNotification', () => {
  it.each(['x-category', 'x-name', 'x-email', 'x-phone', 'x-note'])(
    'escapes the tag <%s>',
    (tagName) => {
      const { html } = renderCustomTourRequestNotification(CUSTOM_TOUR_REQUEST);

      expect(html).not.toContain(`<${tagName}>`);
      expect(html).toContain(`&lt;${tagName}&gt;`);
    },
  );

  it('writes the dates, the provinces, the hotel rating and the room type for the staff', () => {
    const { html } = renderCustomTourRequestNotification(CUSTOM_TOUR_REQUEST);

    expect(html).toContain('15/01/2027');
    expect(html).toContain('20/01/2027');
    expect(html).toContain('Lào Cai, Hà Nội');
    expect(html).toContain('4 sao');
    expect(html).toContain('Deluxe');
  });

  it('writes "Không có" for every choice the customer left empty', () => {
    const { text } = renderCustomTourRequestNotification({
      ...CUSTOM_TOUR_REQUEST,
      provinces: [],
      tourCategoryTitles: [],
      hotelStarRating: null,
      roomType: null,
      customerNote: null,
    });

    expect(text).toContain('Tỉnh thành: Không có.');
    expect(text).toContain('Danh mục quan tâm: Không có.');
    expect(text).toContain('Hạng khách sạn: Không có.');
    expect(text).toContain('Loại phòng: Không có.');
    expect(text).toContain('Ghi chú: Không có.');
  });
});
