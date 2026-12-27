import { describe, expect, it } from '@jest/globals';

import { renderCustomTourRequestConfirmation } from './custom-tour-request-confirmation.template.js';
import type { CustomTourRequestMailContent } from '../../notifier.interface.js';

// Each text value starts with its own tag, so a test can tell which value was escaped.
const CUSTOM_TOUR_REQUEST: CustomTourRequestMailContent = {
  departureDate: '2027-01-15',
  returnDate: '2027-01-20',
  adultCount: 2,
  childCount: 0,
  provinces: [],
  tourCategoryTitles: ['<x-category>Trekking'],
  hotelStarRating: null,
  roomType: null,
  customerName: '<x-name>Emma Wilson',
  customerEmail: 'emma@example.com',
  customerPhone: '+44 20 7946 0958',
  customerNote: '<x-note>Visit https://example.com',
};

describe('renderCustomTourRequestConfirmation', () => {
  it('escapes the name of the customer', () => {
    const { html } = renderCustomTourRequestConfirmation(CUSTOM_TOUR_REQUEST);

    expect(html).not.toContain('<x-name>');
    expect(html).toContain('&lt;x-name&gt;');
  });

  it('leaves out the free-text note', () => {
    const { html, text } = renderCustomTourRequestConfirmation(CUSTOM_TOUR_REQUEST);

    expect(html).not.toContain('x-note');
    expect(text).not.toContain('x-note');
  });

  it('writes the departure date and the return date in words', () => {
    const { html } = renderCustomTourRequestConfirmation(CUSTOM_TOUR_REQUEST);

    expect(html).toContain('lang="en"');
    expect(html).toContain('Friday, January 15, 2027');
    expect(html).toContain('Wednesday, January 20, 2027');
  });
});
