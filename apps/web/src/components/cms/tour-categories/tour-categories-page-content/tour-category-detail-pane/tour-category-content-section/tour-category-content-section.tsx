'use client';

import type { RichTextDocument } from '@svntravel/contract';
import type { Ref } from 'react';

import {
  TextEditor,
  type TextEditorHandle,
} from '@/components/cms/_shared/text-editor/text-editor';

import styles from './tour-category-content-section.module.css';

interface TourCategoryContentSectionProps {
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  editorRef?: Ref<TextEditorHandle>;
  onContentChange: (content: RichTextDocument | null) => void;
  onImagePickerOpen?: () => void;
}

export function TourCategoryContentSection({
  defaultContent,
  contentError,
  disabled,
  editorRef,
  onContentChange,
  onImagePickerOpen,
}: TourCategoryContentSectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Content</h2>

      <TextEditor
        ref={editorRef}
        defaultValue={defaultContent}
        onChange={onContentChange}
        ariaLabel="Content"
        canInsertImage
        onImagePickerOpen={onImagePickerOpen}
        placeholder="Write the tour category content"
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
