import { describe, expect, it } from '@jest/globals';

import { buildMediaKeyClause } from './build-media-key-clause.prisma.js';

describe('buildMediaKeyClause', () => {
  const mediaKeyClause = buildMediaKeyClause('a.png', {
    keyColumnList: ['mainImageKey'],
    additionalMediaColumnList: ['additionalMedia'],
    richTextColumnList: ['content'],
  });

  it('joins the key, additional media and rich text conditions with OR', () => {
    expect(mediaKeyClause.text).toBe(
      [
        '"mainImageKey" = $1',
        `jsonb_path_exists("additionalMedia", $2::jsonpath, jsonb_build_object('key', $3::text))`,
        `jsonb_path_exists("additionalMedia", $4::jsonpath, jsonb_build_object('key', $5::text))`,
        `jsonb_path_exists("content", $6::jsonpath, jsonb_build_object('key', $7::text))`,
      ].join(' OR '),
    );
  });

  it('passes the media key and each path as values', () => {
    expect(mediaKeyClause.values).toEqual([
      'a.png',
      '$.video.thumbnailKey ? (@ == $key)',
      'a.png',
      '$.gallery.imageKeys[*] ? (@ == $key)',
      'a.png',
      'strict $.** ? (@.type == "image" && @.attrs.src == $key)',
      'a.png',
    ]);
  });
});
