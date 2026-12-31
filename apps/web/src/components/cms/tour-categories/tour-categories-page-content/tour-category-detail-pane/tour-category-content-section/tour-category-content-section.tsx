'use client';

import type { RichTextDocument } from '@svntravel/contract';

import { TextEditor } from '@/components/cms/_shared/text-editor/text-editor';

import styles from './tour-category-content-section.module.css';

interface TourCategoryContentSectionProps {
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  onContentChange: (content: RichTextDocument | null) => void;
}

export function TourCategoryContentSection({
  defaultContent,
  contentError,
  disabled,
  onContentChange,
}: TourCategoryContentSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Content</h2>

      <TextEditor
        defaultValue={defaultContent}
        onChange={onContentChange}
        ariaLabel="Content"
        canInsertImage
        placeholder="Write the tour category content"
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
