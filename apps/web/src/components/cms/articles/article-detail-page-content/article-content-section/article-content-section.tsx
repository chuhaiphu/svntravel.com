'use client';

import type { ArticleKind, RichTextDocument } from '@svntravel/contract';

import { TextEditor } from '@/components/cms/_shared/text-editor/text-editor';
import { ArticleKindDisplay } from '@/constants/article-constants';

import styles from './article-content-section.module.css';

interface ArticleContentSectionProps {
  kind: ArticleKind;
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  onContentChange: (content: RichTextDocument | null) => void;
}

export function ArticleContentSection({
  kind,
  defaultContent,
  contentError,
  disabled,
  onContentChange,
}: ArticleContentSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Content</h2>

      <TextEditor
        defaultValue={defaultContent}
        onChange={onContentChange}
        ariaLabel="Content"
        canInsertImage
        placeholder={`Write the ${ArticleKindDisplay[kind].toLowerCase()} content`}
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
