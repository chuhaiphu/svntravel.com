import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import {
  replaceBannersSchema,
  replaceBrandsSchema,
  replaceSocialsSchema,
  updateSiteSettingSchema,
} from './site-setting.schema.js';
import {
  BANNER_COUNT_MAX,
  BRAND_COUNT_MAX,
  OPENING_HOURS_COUNT_MAX,
  SOCIAL_PLATFORM,
} from '../../constants/site-setting.constant.js';

const SOCIAL = {
  id: 'facebook-link',
  platform: SOCIAL_PLATFORM.FACEBOOK,
  url: 'https://facebook.com/svntravelcom',
  isActive: true,
};

const BANNER = { id: 'banner-1', imageUrl: 'https://cms-media.svntravel.com/media/banner.jpg' };

const BRAND = { id: 'brand-1', name: 'Example Airline' };

const OPENING_HOURS = { dayOfWeek: ['MONDAY'], opens: '09:00', closes: '20:00' };

const firstIssueMessage = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].message;

describe('replaceSocialsSchema', () => {
  it.each(Object.values(SOCIAL_PLATFORM))('accepts the platform %p', (platform) => {
    expect(replaceSocialsSchema.safeParse({ value: [{ ...SOCIAL, platform }] }).success).toBe(
      true,
    );
  });

  it.each(['YOUTUBE', 'facebook'])('rejects the platform %p', (platform) => {
    expect(replaceSocialsSchema.safeParse({ value: [{ ...SOCIAL, platform }] }).success).toBe(
      false,
    );
  });

  it.each([
    'https://maps.app.goo.gl/VQMkuLYUYbauMrkM9',
    'https://www.youtube.com/watch?v=3dYGqhj6ec8&t=1s',
  ])('accepts the link %p', (url) => {
    expect(replaceSocialsSchema.safeParse({ value: [{ ...SOCIAL, url }] }).success).toBe(true);
  });

  it.each([
    'http://facebook.com/svntravelcom',
    'javascript:alert(1)',
    'mailto:contact@svntravel.com',
    'https://localhost',
  ])('rejects the link %p', (url) => {
    const result = replaceSocialsSchema.safeParse({ value: [{ ...SOCIAL, url }] });

    expect(firstIssueMessage(result)).toBe('Enter a link that starts with https://');
  });

  it('removes the bidi control characters of a copied phone number', () => {
    const result = replaceSocialsSchema.safeParse({
      value: [{ ...SOCIAL, url: 'https://wa.me/\u202a84912345678\u202c' }],
    });

    expect(result.data?.value[0].url).toBe('https://wa.me/84912345678');
  });
});

describe('replaceBannersSchema', () => {
  it.each([
    'https://svntravel.com/blogs/cam-nang-du-lich-sa-pa',
    'mailto:contact@svntravel.com',
    'tel:0900000000',
  ])('accepts the link %p', (href) => {
    expect(replaceBannersSchema.safeParse({ value: [{ ...BANNER, href }] }).success).toBe(true);
  });

  it.each(['http://svntravel.com', 'javascript:alert(1)'])('rejects the link %p', (href) => {
    const result = replaceBannersSchema.safeParse({ value: [{ ...BANNER, href }] });

    expect(firstIssueMessage(result)).toBe(
      'Enter a link that starts with https://, mailto: or tel:',
    );
  });

  it('removes the bidi control characters of a copied phone number', () => {
    const result = replaceBannersSchema.safeParse({
      value: [{ ...BANNER, href: 'tel:\u202a0900000000\u202c' }],
    });

    expect(result.data?.value[0].href).toBe('tel:0900000000');
  });

  it(`accepts ${BANNER_COUNT_MAX} banners`, () => {
    const bannerList = Array.from({ length: BANNER_COUNT_MAX }, (_, index) => ({
      ...BANNER,
      id: `banner-${index}`,
    }));

    expect(replaceBannersSchema.safeParse({ value: bannerList }).success).toBe(true);
  });

  it('refuses one banner more than the maximum', () => {
    const bannerList = Array.from({ length: BANNER_COUNT_MAX + 1 }, (_, index) => ({
      ...BANNER,
      id: `banner-${index}`,
    }));

    expect(firstIssueMessage(replaceBannersSchema.safeParse({ value: bannerList }))).toBe(
      `You can only add up to ${BANNER_COUNT_MAX} banners`,
    );
  });
});

describe('replaceBrandsSchema', () => {
  it.each(['https://example.com', 'mailto:contact@svntravel.com', 'tel:0900000000'])(
    'accepts the link %p',
    (href) => {
      expect(replaceBrandsSchema.safeParse({ value: [{ ...BRAND, href }] }).success).toBe(true);
    },
  );

  it.each(['http://example.com', 'javascript:alert(1)'])('rejects the link %p', (href) => {
    const result = replaceBrandsSchema.safeParse({ value: [{ ...BRAND, href }] });

    expect(firstIssueMessage(result)).toBe(
      'Enter a link that starts with https://, mailto: or tel:',
    );
  });

  it(`accepts ${BRAND_COUNT_MAX} brands`, () => {
    const brandList = Array.from({ length: BRAND_COUNT_MAX }, (_, index) => ({
      id: `brand-${index}`,
      name: `Brand ${index}`,
    }));

    expect(replaceBrandsSchema.safeParse({ value: brandList }).success).toBe(true);
  });

  it('refuses one brand more than the maximum', () => {
    const brandList = Array.from({ length: BRAND_COUNT_MAX + 1 }, (_, index) => ({
      id: `brand-${index}`,
      name: `Brand ${index}`,
    }));

    expect(firstIssueMessage(replaceBrandsSchema.safeParse({ value: brandList }))).toBe(
      `You can only add up to ${BRAND_COUNT_MAX} brands`,
    );
  });
});

describe('updateSiteSettingSchema — the landing video', () => {
  it.each(['https://www.youtube.com/watch?v=3dYGqhj6ec8&t=1s', null])(
    'accepts %p',
    (landingVideoUrl) => {
      expect(updateSiteSettingSchema.safeParse({ landingVideoUrl }).success).toBe(true);
    },
  );

  it('rejects a link that is not https', () => {
    const result = updateSiteSettingSchema.safeParse({
      landingVideoUrl: 'http://www.youtube.com/watch?v=3dYGqhj6ec8',
    });

    expect(firstIssueMessage(result)).toBe('Enter a link that starts with https://');
  });
});

describe('updateSiteSettingSchema — the contact phone', () => {
  it('removes the bidi control characters of a copied phone number', () => {
    const result = updateSiteSettingSchema.safeParse({
      contactPhone: '\u202a+84 900 000 000\u202c',
    });

    expect(result.data?.contactPhone).toBe('+84 900 000 000');
  });
});

describe('updateSiteSettingSchema — the opening hours', () => {
  it('accepts a day span, a split day and a range past midnight', () => {
    const result = updateSiteSettingSchema.safeParse({
      openingHours: [
        { dayOfWeek: ['MONDAY', 'TUESDAY'], opens: '09:00', closes: '12:00' },
        { dayOfWeek: ['MONDAY'], opens: '13:30', closes: '20:00' },
        { dayOfWeek: ['SATURDAY'], opens: '22:00', closes: '02:00' },
      ],
    });

    expect(result.success).toBe(true);
  });

  it.each([
    ['opens', 'Enter an opening time'],
    ['closes', 'Enter a closing time'],
  ])('asks for %s when it is left empty', (field, message) => {
    const result = updateSiteSettingSchema.safeParse({
      openingHours: [{ ...OPENING_HOURS, [field]: '' }],
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it.each([
    ['opens', '9:00', 'Enter an opening time in HH:mm format'],
    ['opens', '09:00:00', 'Enter an opening time in HH:mm format'],
    ['opens', '25:00', 'Enter an opening time in HH:mm format'],
    ['closes', '25:00', 'Enter a closing time in HH:mm format'],
  ])('answers %s sent as %p', (field, value, message) => {
    const result = updateSiteSettingSchema.safeParse({
      openingHours: [{ ...OPENING_HOURS, [field]: value }],
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it.each([
    ['no day', { dayOfWeek: [] }, 'Select at least one day'],
    ['a repeated day', { dayOfWeek: ['MONDAY', 'MONDAY'] }, 'Select each day only once'],
    [
      'equal times',
      { closes: '09:00' },
      'Enter a closing time different from the opening time',
    ],
  ])('rejects %s', (_case, override, message) => {
    const result = updateSiteSettingSchema.safeParse({
      openingHours: [{ ...OPENING_HOURS, ...override }],
    });

    expect(firstIssueMessage(result)).toBe(message);
  });

  it(`accepts ${OPENING_HOURS_COUNT_MAX} entries`, () => {
    const openingHoursList = Array.from(
      { length: OPENING_HOURS_COUNT_MAX },
      () => OPENING_HOURS,
    );

    expect(updateSiteSettingSchema.safeParse({ openingHours: openingHoursList }).success).toBe(
      true,
    );
  });

  it('refuses one entry more than the maximum', () => {
    const openingHoursList = Array.from(
      { length: OPENING_HOURS_COUNT_MAX + 1 },
      () => OPENING_HOURS,
    );

    expect(
      firstIssueMessage(updateSiteSettingSchema.safeParse({ openingHours: openingHoursList })),
    ).toBe(`You can only add up to ${OPENING_HOURS_COUNT_MAX} opening hours`);
  });
});
