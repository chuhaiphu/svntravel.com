import type { RichTextDocument } from '@svntravel/contract';

type RichTextBlock = RichTextDocument['content'][number];

const mapImageSource = (
  block: RichTextBlock,
  mapSource: (source: string) => string,
): RichTextBlock => {
  switch (block.type) {
    case 'image':
      return { ...block, attrs: { ...block.attrs, src: mapSource(block.attrs.src) } };
    case 'bulletList':
    case 'orderedList':
      return {
        ...block,
        content: block.content.map((listItem) => ({
          ...listItem,
          content: listItem.content.map((child) => mapImageSource(child, mapSource)),
        })),
      };
    case 'blockquote':
      return {
        ...block,
        content: block.content.map((child) => mapImageSource(child, mapSource)),
      };
    case 'paragraph':
    case 'heading':
    case 'horizontalRule':
      return block;
  }
};

export const generateRichTextWithImageSource = (
  document: RichTextDocument,
  mapSource: (source: string) => string,
): RichTextDocument => ({
  ...document,
  content: document.content.map((block) => mapImageSource(block, mapSource)),
});
