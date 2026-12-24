import { z } from 'zod';

import { DAY_OF_WEEK } from '../../constants/day-of-week.constant.js';
import {
  BANNER_COUNT_MAX,
  BRAND_COUNT_MAX,
  OPENING_HOURS_COUNT_MAX,
  SOCIAL_PLATFORM,
} from '../../constants/site-setting.constant.js';
import { HH_MM_REGEX } from '../../constants/time.constant.js';
import { hasUniqueItemList } from '../utils/has-unique-item-list.js';
import { removeBidiControlCharacters } from '../utils/remove-bidi-control-characters.js';

const httpsLinkField = z
  .string()
  .overwrite(removeBidiControlCharacters)
  .pipe(
    z.url({
      protocol: /^https$/,
      hostname: z.regexes.domain,
      error: 'Enter a link that starts with https://',
    }),
  );

const linkHrefField = z
  .string()
  .overwrite(removeBidiControlCharacters)
  .pipe(
    z.union(
      [
        z.url({ protocol: /^https$/, hostname: z.regexes.domain }),
        z.url({ protocol: /^(mailto|tel)$/ }),
      ],
      { error: 'Enter a link that starts with https://, mailto: or tel:' },
    ),
  );

const socialSchema = z.strictObject({
  id: z.string().trim().min(1),
  platform: z.enum(SOCIAL_PLATFORM),
  url: httpsLinkField,
  isActive: z.boolean(),
});

const openingHoursSpecificationSchema = z
  .strictObject({
    dayOfWeek: z
      .array(z.enum(DAY_OF_WEEK))
      .min(1, { error: 'Select at least one day' })
      .refine(hasUniqueItemList, { error: 'Select each day only once' }),
    opens: z
      .string()
      .trim()
      .min(1, { error: 'Enter an opening time' })
      .regex(HH_MM_REGEX, { error: 'Enter an opening time in HH:mm format' }),
    closes: z
      .string()
      .trim()
      .min(1, { error: 'Enter a closing time' })
      .regex(HH_MM_REGEX, { error: 'Enter a closing time in HH:mm format' }),
  })
  .refine((specification) => specification.opens !== specification.closes, {
    error: 'Enter a closing time different from the opening time',
    path: ['closes'],
  });

const brandSchema = z.strictObject({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, { error: 'Enter a name' }),
  href: linkHrefField.optional(),
  logoUrl: z.url({ error: 'Select an image' }).optional(),
});

const bannerSchema = z.strictObject({
  id: z.string().trim().min(1),
  imageUrl: z.url({ error: 'Select an image' }),
  href: linkHrefField.optional(),
  title: z.string().trim().min(1).optional(),
  subTitle: z.string().trim().min(1).optional(),
});

export const updateSiteSettingSchema = z.strictObject({
  maintenanceMode: z.boolean().optional(),
  siteName: z.string().trim().min(1).nullish(),
  seoTitle: z.string().trim().min(1).nullish(),
  seoDescription: z.string().trim().min(1).nullish(),
  faviconUrl: z.url().nullish(),
  logoUrl: z.url().nullish(),
  contactEmail: z.email().nullish(),
  contactPhone: z.string().overwrite(removeBidiControlCharacters).trim().min(1).nullish(),
  contactAddress: z.string().trim().min(1).nullish(),
  landingVideoUrl: httpsLinkField.nullish(),
  openingHours: z
    .array(openingHoursSpecificationSchema)
    .max(OPENING_HOURS_COUNT_MAX, {
      error: `You can only add up to ${OPENING_HOURS_COUNT_MAX} opening hours`,
    })
    .optional(),
});

export const replaceSocialsSchema = z.strictObject({ value: z.array(socialSchema) });
export const replaceBrandsSchema = z.strictObject({
  value: z
    .array(brandSchema)
    .max(BRAND_COUNT_MAX, { error: `You can only add up to ${BRAND_COUNT_MAX} brands` }),
});
export const replaceBannersSchema = z.strictObject({
  value: z
    .array(bannerSchema)
    .max(BANNER_COUNT_MAX, { error: `You can only add up to ${BANNER_COUNT_MAX} banners` }),
});
