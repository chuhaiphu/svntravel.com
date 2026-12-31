'use client';

import type { RichTextDocument } from '@svntravel/contract';

import { TextEditor } from '@/components/cms/_shared/text-editor/text-editor';

import styles from './page-content-section.module.css';

interface PageContentSectionProps {
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  onContentChange: (content: RichTextDocument | null) => void;
}

export function PageContentSection({
  defaultContent,
  contentError,
  disabled,
  onContentChange,
}: PageContentSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Content</h2>

      <TextEditor
        defaultValue={defaultContent}
        onChange={onContentChange}
        ariaLabel="Content"
        canInsertImage
        placeholder="Write the page content"
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
