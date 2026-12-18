'use client';

import type { ArticleKind, RichTextDocument } from '@svntravel/contract';
import type { Ref } from 'react';

import {
  TextEditor,
  type TextEditorHandle,
} from '@/components/cms/_shared/text-editor/text-editor';
import { ArticleKindDisplay } from '@/constants/article-constants';

import styles from './article-content-section.module.css';

interface ArticleContentSectionProps {
  kind: ArticleKind;
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  editorRef?: Ref<TextEditorHandle>;
  onContentChange: (content: RichTextDocument | null) => void;
  onImagePickerOpen?: () => void;
}

export function ArticleContentSection({
  kind,
  defaultContent,
  contentError,
  disabled,
  editorRef,
  onContentChange,
  onImagePickerOpen,
}: ArticleContentSectionProps) {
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
        placeholder={`Write the ${ArticleKindDisplay[kind].toLowerCase()} content`}
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
