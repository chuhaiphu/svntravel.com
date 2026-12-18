import type { RichTextDocument } from '@svntravel/contract';

type RichTextBlock = RichTextDocument['content'][number];

function formatBlockText(block: RichTextBlock): string {
  switch (block.type) {
    case 'paragraph':
    case 'heading':
      return (block.content ?? [])
        .map((inline) => (inline.type === 'text' ? inline.text : ' '))
        .join('');
    case 'bulletList':
    case 'orderedList':
      return block.content
        .flatMap((listItem) => listItem.content.map(formatBlockText))
        .join(' ');
    case 'blockquote':
      return block.content.map(formatBlockText).join(' ');
    case 'horizontalRule':
    case 'image':
      return '';
  }
}

/**
 * @param document - A rich-text document, e.g. a heading "Thông tin liên hệ" and a paragraph
 *   "Hotline: 0900000000", or `null`.
 * @param maxLength - The longest excerpt, e.g. `160`.
 * @returns The text of every block on one line, cut at `maxLength`; `''` for `null`, e.g.
 *   `'Thông tin liên hệ Hotline: 0900000000'`.
 *
 * @example
 * formatRichTextExcerpt(document, 160); // → 'Thông tin liên hệ Hotline: 0900000000'
 * formatRichTextExcerpt(document, 17);  // → 'Thông tin liên hệ'
 * formatRichTextExcerpt(null, 160);     // → ''
 */
export function formatRichTextExcerpt(
  document: RichTextDocument | null,
  maxLength: number,
): string {
  if (!document) return '';

  const text = document.content.map(formatBlockText).join(' ').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? text.slice(0, maxLength) : text;
}
