import slugify from 'slugify';

export const generateSlug = (title: string): string =>
  slugify(title, { lower: true, strict: true, locale: 'vi', trim: true });
