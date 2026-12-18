import { Prisma } from './prisma/generated/client.js';

// These paths run in lax mode,
// so a document without the video or gallery block matches nothing instead of raising an error.
const ADDITIONAL_MEDIA_PATH_LIST = [
  '$.video.thumbnailKey ? (@ == $key)',
  '$.gallery.imageKeys[*] ? (@ == $key)',
];

const RICH_TEXT_IMAGE_PATH = 'strict $.** ? (@.type == "image" && @.attrs.src == $key)';

export const buildMediaKeyClause = (
  mediaKey: string,
  columnGroup: {
    keyColumnList: string[];
    additionalMediaColumnList?: string[];
    richTextColumnList?: string[];
  },
): Prisma.Sql => {
  const additionalMediaConditionList = (columnGroup.additionalMediaColumnList ?? []).flatMap(
    (column) =>
      ADDITIONAL_MEDIA_PATH_LIST.map(
        (path) =>
          Prisma.sql`jsonb_path_exists(${Prisma.raw(`"${column}"`)}, ${path}::jsonpath, jsonb_build_object('key', ${mediaKey}::text))`,
      ),
  );

  const conditionList = [
    ...columnGroup.keyColumnList.map(
      (column) => Prisma.sql`${Prisma.raw(`"${column}"`)} = ${mediaKey}`,
    ),
    ...additionalMediaConditionList,
    ...(columnGroup.richTextColumnList ?? []).map(
      (column) =>
        Prisma.sql`jsonb_path_exists(${Prisma.raw(`"${column}"`)}, ${RICH_TEXT_IMAGE_PATH}::jsonpath, jsonb_build_object('key', ${mediaKey}::text))`,
    ),
  ];

  return Prisma.join(conditionList, ' OR ');
};
