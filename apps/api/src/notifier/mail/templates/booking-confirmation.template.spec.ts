import { describe, expect, it } from '@jest/globals';

import { renderBookingConfirmation } from './booking-confirmation.template.js';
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
  customerName: '<x-name>Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 20 7946 0958',
  customerNote: '<x-note>Visit https://example.com',
};

describe('renderBookingConfirmation', () => {
  it.each(['x-title', 'x-name'])('escapes the tag <%s>', (tagName) => {
    const { html } = renderBookingConfirmation(BOOKING);

    expect(html).not.toContain(`<${tagName}>`);
    expect(html).toContain(`&lt;${tagName}&gt;`);
  });

  it('leaves out the free-text note', () => {
    const { html, text } = renderBookingConfirmation(BOOKING);

    expect(html).not.toContain('x-note');
    expect(text).not.toContain('x-note');
  });

  it('writes the departure date in words and the total with commas', () => {
    const { html } = renderBookingConfirmation(BOOKING);

    expect(html).toContain('lang="en"');
    expect(html).toContain('Friday, January 15, 2027');
    expect(html).toContain('7,980,000 VND');
  });
});
