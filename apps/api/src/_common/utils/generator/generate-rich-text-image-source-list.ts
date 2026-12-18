import type { RichTextDocument } from '@svntravel/contract';

type RichTextBlock = RichTextDocument['content'][number];

const readImageSourceList = (block: RichTextBlock): string[] => {
  switch (block.type) {
    case 'image':
      return [block.attrs.src];
    case 'bulletList':
    case 'orderedList':
      return block.content.flatMap((listItem) => listItem.content.flatMap(readImageSourceList));
    case 'blockquote':
      return block.content.flatMap(readImageSourceList);
    case 'paragraph':
    case 'heading':
    case 'horizontalRule':
      return [];
  }
};

export const generateRichTextImageSourceList = (document: RichTextDocument): string[] =>
  document.content.flatMap(readImageSourceList);
