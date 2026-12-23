import type { RichTextDocument } from '@svntravel/contract';

import { RichText } from '@/components/primitive/rich-text/rich-text';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';
import { formatTextExcerpt } from '@/utils/formatter/format-text-excerpt';

import styles from './category-intro.module.css';
import { CollapsibleIntro } from './collapsible-intro/collapsible-intro';

// The excerpt takes two lines on a computer, and the shorter one takes three lines on a phone.
const EXCERPT_LENGTH_MAX = 115;
const PHONE_EXCERPT_LENGTH_MAX = 100;

interface CategoryIntroProps {
  content: RichTextDocument;
}

export function CategoryIntro({ content }: CategoryIntroProps) {
  const text = formatRichTextExcerpt(content, Infinity);
  const excerpt = formatTextExcerpt(text, EXCERPT_LENGTH_MAX);
  const phoneExcerpt = formatTextExcerpt(text, PHONE_EXCERPT_LENGTH_MAX);
  const isParagraphOnly = content.content.every((block) => block.type === 'paragraph');
  const isShownInFull = !text || (excerpt === text && isParagraphOnly);

  const richText = <RichText document={content} classNames={{ root: styles.content }} />;

  return (
    <div className={styles.intro}>
      {isShownInFull ? (
        richText
      ) : (
        <CollapsibleIntro excerpt={excerpt} phoneExcerpt={phoneExcerpt}>
          {richText}
        </CollapsibleIntro>
      )}
    </div>
  );
}
