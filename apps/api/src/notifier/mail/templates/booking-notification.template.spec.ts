import { describe, expect, it } from '@jest/globals';

import { renderBookingNotification } from './booking-notification.template.js';
import type { BookingMailContent } from '../../notifier.interface.js';

// Each text value starts with its own tag, so a test can tell which value was escaped.
const BOOKING: BookingMailContent = {
  tourTitle: '<x-title>Sa Pa Trekking',
  departureDate: '2027-01-15',
  adultCount: 2,
  childCount: 1,
  adultUnitPrice: 2_990_000,
  childUnitPrice: 2_000_000,
  totalPrice: 7_980_000,
  customerName: '<x-name>Nguyễn Thị Mai',
  customerEmail: '<x-email>mai@gmail.com',
  customerPhone: '<x-phone>0909 123 456',
  customerNote: '<x-note>Vegetarian meals',
};

describe('renderBookingNotification', () => {
  it.each(['x-title', 'x-name', 'x-email', 'x-phone', 'x-note'])(
    'escapes the tag <%s>',
    (tagName) => {
      const { html } = renderBookingNotification(BOOKING);

      expect(html).not.toContain(`<${tagName}>`);
      expect(html).toContain(`&lt;${tagName}&gt;`);
    },
  );

  it('writes the departure date, the unit prices and the total in the Vietnamese format', () => {
    const { html } = renderBookingNotification(BOOKING);

    expect(html).toContain('15/01/2027');
    expect(html).toContain('2 × 2.990.000 VND');
    expect(html).toContain('1 × 2.000.000 VND');
    expect(html).toContain('7.980.000 VND');
  });

  it('writes the child count alone for a tour with no child price', () => {
    const { html } = renderBookingNotification({
      ...BOOKING,
      childCount: 0,
      childUnitPrice: null,
      totalPrice: 5_980_000,
    });

    expect(html).toContain('<td>0</td>');
  });
});
