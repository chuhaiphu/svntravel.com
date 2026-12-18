'use client';

import type { ArticleKind, RichTextDocument } from '@svntravel/contract';
import type { Ref } from 'react';

import {
  TextEditor,
  type TextEditorHandle,
} from '@/components/cms/_shared/text-editor/text-editor';
import { ArticleKindDisplay } from '@/constants/article-constants';

import styles from './article-category-content-section.module.css';

interface ArticleCategoryContentSectionProps {
  kind: ArticleKind;
  defaultContent: RichTextDocument | null;
  contentError?: string;
  disabled: boolean;
  editorRef?: Ref<TextEditorHandle>;
  onContentChange: (content: RichTextDocument | null) => void;
  onImagePickerOpen?: () => void;
}

export function ArticleCategoryContentSection({
  kind,
  defaultContent,
  contentError,
  disabled,
  editorRef,
  onContentChange,
  onImagePickerOpen,
}: ArticleCategoryContentSectionProps) {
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
        placeholder={`Write the ${ArticleKindDisplay[kind].toLowerCase()} category content`}
        error={contentError}
        disabled={disabled}
      />
    </section>
  );
}
