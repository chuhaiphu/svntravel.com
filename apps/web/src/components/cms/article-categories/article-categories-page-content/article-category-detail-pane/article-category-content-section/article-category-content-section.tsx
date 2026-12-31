'use client';

import type { ArticleKind, RichTextDocument } from '@svntravel/contract';

import { TextEditor } from '@/components/cms/_shared/text-editor/text-editor';
import { ArticleKindDisplay } from '@/constants/article-constants';

import styles from './article-category-content-section.module.css';

interface ArticleCategoryContentSectionProps {
  kind: ArticleKind;
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  onContentChange: (content: RichTextDocument | null) => void;
}

export function ArticleCategoryContentSection({
  kind,
  defaultContent,
  contentError,
  disabled,
  onContentChange,
}: ArticleCategoryContentSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Content</h2>

      <TextEditor
        defaultValue={defaultContent}
        onChange={onContentChange}
        ariaLabel="Content"
        canInsertImage
        placeholder={`Write the ${ArticleKindDisplay[kind].toLowerCase()} category content`}
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
