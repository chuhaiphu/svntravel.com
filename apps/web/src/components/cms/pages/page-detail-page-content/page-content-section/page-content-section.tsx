'use client';

import type { RichTextDocument } from '@svntravel/contract';
import type { Ref } from 'react';

import {
  TextEditor,
  type TextEditorHandle,
} from '@/components/cms/_shared/text-editor/text-editor';

import styles from './page-content-section.module.css';

interface PageContentSectionProps {
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  editorRef?: Ref<TextEditorHandle>;
  onContentChange: (content: RichTextDocument | null) => void;
  onImagePickerOpen?: () => void;
}

export function PageContentSection({
  defaultContent,
  contentError,
  disabled,
  editorRef,
  onContentChange,
  onImagePickerOpen,
}: PageContentSectionProps) {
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
        placeholder="Write the page content"
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
