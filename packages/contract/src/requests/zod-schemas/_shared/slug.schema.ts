import { z } from 'zod';

import { SLUG_REGEX } from '../../../constants/slug.constant.js';
import { generateSlug } from '../../utils/generate-slug.js';

export const slugField = z
  .string()
  .trim()
  .min(1, { error: 'Enter a URL' })
  .regex(SLUG_REGEX, { error: 'URL must only include lowercase letters, numbers and hyphens' });

export const hasResolvableSlug = (fields: { title: string; slug?: string }): boolean =>
  fields.slug !== undefined || generateSlug(fields.title) !== '';
