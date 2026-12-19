import type { z } from 'zod';

import {
  createTourCategorySchema,
  createTourSchema,
  publicTourFilterSchema,
  replaceTourCategoriesSchema,
  tourFilterSchema,
  updateTourCategorySchema,
  updateTourSchema,
} from './zod-schemas/tour.schema.js';

export type CreateTourRequest = z.infer<typeof createTourSchema>;
export type UpdateTourRequest = z.infer<typeof updateTourSchema>;
export type ReplaceTourCategoriesRequest = z.infer<typeof replaceTourCategoriesSchema>;
export type TourFilterRequest = z.infer<typeof tourFilterSchema>;
export type PublicTourFilterRequest = z.infer<typeof publicTourFilterSchema>;

export type CreateTourCategoryRequest = z.infer<typeof createTourCategorySchema>;
export type UpdateTourCategoryRequest = z.infer<typeof updateTourCategorySchema>;
