'use client';

import type { RichTextDocument } from '@svntravel/contract';

import { TextEditor } from '@/components/cms/_shared/text-editor/text-editor';

import styles from './tour-content-section.module.css';

interface TourContentSectionProps {
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  onContentChange: (content: RichTextDocument | null) => void;
}

export function TourContentSection({
  defaultContent,
  contentError,
  disabled,
  onContentChange,
}: TourContentSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Content</h2>

      <TextEditor
        defaultValue={defaultContent}
        onChange={onContentChange}
        ariaLabel="Content"
        canInsertImage
        placeholder="Write the tour content"
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
