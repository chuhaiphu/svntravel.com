import { describe, expect, it } from '@jest/globals';
import type { z } from 'zod';

import { createPageSchema, pageFilterSchema, updatePageSchema } from './page.schema.js';
import { BLOCK_POSITION } from '../../constants/block-position.constant.js';
import { PAGE_TYPE } from '../../constants/page.constant.js';
import { VISIBILITY } from '../../constants/visibility.constant.js';

const firstIssueCode = (result: z.ZodSafeParseResult<unknown>) =>
  result.success ? undefined : result.error.issues[0].code;

describe('createPageSchema', () => {
  it('accepts a page with a title alone', () => {
    expect(createPageSchema.safeParse({ title: 'Bảng giá' }).success).toBe(true);
  });

  it.each([
    ['type', PAGE_TYPE.CONTACT],
    ['visibility', VISIBILITY.PUBLIC],
    ['additionalMedia', {}],
  ])('refuses %s, which a new page takes from the database', (field, value) => {
    const result = createPageSchema.safeParse({ title: 'Bảng giá', [field]: value });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('updatePageSchema', () => {
  it('accepts a type, a visibility and an additional media', () => {
    const result = updatePageSchema.safeParse({
      type: PAGE_TYPE.CONTACT,
      visibility: VISIBILITY.PUBLIC,
      additionalMedia: {
        video: { url: 'https://youtu.be/abc', position: BLOCK_POSITION.TOP },
        gallery: {
          imageUrls: ['https://cms-media.svntravel.com/media/image-1.jpg'],
          position: BLOCK_POSITION.BOTTOM,
        },
      },
    });

    expect(result.success).toBe(true);
  });

  it('refuses a null additional media', () => {
    const result = updatePageSchema.safeParse({ additionalMedia: null });

    expect(firstIssueCode(result)).toBe('invalid_type');
  });

  it('refuses videoUrl, which moved into additionalMedia', () => {
    const result = updatePageSchema.safeParse({ videoUrl: 'https://youtu.be/abc' });

    expect(firstIssueCode(result)).toBe('unrecognized_keys');
  });
});

describe('pageFilterSchema', () => {
  it.each(['title', 'updatedAt'])('sorts by %p', (sortBy) => {
    expect(pageFilterSchema.safeParse({ sortBy }).success).toBe(true);
  });

  it('rejects a sort field outside the list', () => {
    expect(pageFilterSchema.safeParse({ sortBy: 'createdAt' }).success).toBe(false);
  });
});
