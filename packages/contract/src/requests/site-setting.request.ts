import type { z } from 'zod';

import {
  replaceBannersSchema,
  replaceBrandsSchema,
  replaceSocialsSchema,
  updateSiteSettingSchema,
} from './zod-schemas/site-setting.schema.js';

export type UpdateSiteSettingRequest = z.infer<typeof updateSiteSettingSchema>;
export type ReplaceSocialsRequest = z.infer<typeof replaceSocialsSchema>;
export type ReplaceBrandsRequest = z.infer<typeof replaceBrandsSchema>;
export type ReplaceBannersRequest = z.infer<typeof replaceBannersSchema>;

export type Social = ReplaceSocialsRequest['value'][number];
export type Brand = ReplaceBrandsRequest['value'][number];
export type Banner = ReplaceBannersRequest['value'][number];
export type OpeningHoursSpecification = NonNullable<
  UpdateSiteSettingRequest['openingHours']
>[number];
