import { describe, expect, it } from '@jest/globals';

import { generateWhatsappMessageUrl } from './generate-whatsapp-message-url';

const WHATSAPP_URL = 'https://wa.me/84912345678';

describe('generateWhatsappMessageUrl', () => {
  it('adds the message with a tour name and a tour address', () => {
    const message =
      'Hi, I\'d like to inquire about the tour "Cu Chi Tunnels Half Day Tour".\n' +
      'https://svntravel.com/tours/cu-chi-tunnels-half-day-tour';

    expect(generateWhatsappMessageUrl(WHATSAPP_URL, message)).toBe(
      'https://wa.me/84912345678?text=Hi%2C%20I%27d%20like%20to%20inquire%20about%20the%20tour' +
        '%20%22Cu%20Chi%20Tunnels%20Half%20Day%20Tour%22.' +
        '%0Ahttps%3A%2F%2Fsvntravel.com%2Ftours%2Fcu-chi-tunnels-half-day-tour',
    );
  });

  it.each(['Mỹ Tho - Cái Bè', 'Hạ Long & Sa Pa', '50% off #1 tour?', 'Day 1 + Day 2 = 2 days'])(
    'keeps every character of %p',
    (message) => {
      const messageUrl = new URL(generateWhatsappMessageUrl(WHATSAPP_URL, message));

      expect(messageUrl.searchParams.get('text')).toBe(message);
      expect(messageUrl.hash).toBe('');
      expect(messageUrl.search).not.toContain('+');
    },
  );

  it('keeps the slash at the end of the link', () => {
    expect(generateWhatsappMessageUrl('https://wa.me/84912345678/', 'Hello')).toBe(
      'https://wa.me/84912345678/?text=Hello',
    );
  });

  it('replaces the message that the link already holds', () => {
    expect(generateWhatsappMessageUrl('https://wa.me/84912345678?text=Hi', 'Hello')).toBe(
      'https://wa.me/84912345678?text=Hello',
    );
  });

  it('keeps the phone number of a link that holds it in a parameter', () => {
    expect(
      generateWhatsappMessageUrl('https://api.whatsapp.com/send/?phone=84912345678', 'Hello'),
    ).toBe('https://api.whatsapp.com/send/?phone=84912345678&text=Hello');
  });
});
