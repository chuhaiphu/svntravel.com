import { describe, expect, it } from '@jest/globals';

import { mediaFilterSchema, updateMediaSchema, uploadMediaSchema } from './media.schema.js';
import { MEDIA_TYPE } from '../../constants/media.constant.js';

describe('uploadMediaSchema', () => {
  it.each([
    ['no title or description', {}],
    ['a null title and description', { title: null, description: null }],
    [
      'a title and a description',
      { title: 'Vịnh Hạ Long', description: 'Toàn cảnh vịnh từ trên cao' },
    ],
  ])('accepts %s', (_case, input) => {
    expect(uploadMediaSchema.safeParse(input).success).toBe(true);
  });

  it.each(['title', 'description'])('rejects a blank %s', (field) => {
    expect(uploadMediaSchema.safeParse({ [field]: '   ' }).success).toBe(false);
  });
});

describe('updateMediaSchema', () => {
  it('clears the title with null and leaves out the description it is not sent', () => {
    const result = updateMediaSchema.safeParse({ title: null });

    expect(result.success && result.data).toEqual({ title: null });
  });

  it('rejects a field outside the media fields', () => {
    expect(
      updateMediaSchema.safeParse({ url: 'https://cms-media.svntravel.com/a.jpg' }).success,
    ).toBe(false);
  });
});

describe('mediaFilterSchema', () => {
  it.each(Object.values(MEDIA_TYPE))('filters by the type %p', (type) => {
    expect(mediaFilterSchema.safeParse({ type }).success).toBe(true);
  });

  it('rejects a type outside the list', () => {
    expect(mediaFilterSchema.safeParse({ type: 'VIDEO' }).success).toBe(false);
  });

  it.each(['name', 'createdAt'])('sorts by %p', (sortBy) => {
    expect(mediaFilterSchema.safeParse({ sortBy }).success).toBe(true);
  });
});
