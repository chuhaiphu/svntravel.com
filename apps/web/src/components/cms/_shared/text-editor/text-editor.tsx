'use client';

import type { RichTextDocument } from '@svntravel/contract';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react';

import {
  RICH_TEXT_EXTENSION_LIST,
  TEXT_EXTENSION_LIST,
} from '@/components/primitive/rich-text/rich-text-extension-list';
import type { MediaPickerItem } from '@/interfaces/media-interfaces';

import { TextEditorToolbar } from './text-editor-toolbar/text-editor-toolbar';
import styles from './text-editor.module.css';

export type ImagePickerIntent = 'insert' | 'replace';

export interface TextEditorHandle {
  selectImage: (media: MediaPickerItem) => void;
}

interface TextEditorProps {
  ref?: Ref<TextEditorHandle>;
  defaultValue: RichTextDocument | null;
  onChange: (value: RichTextDocument | null) => void;
  ariaLabel: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  canInsertImage?: boolean;
  onImagePickerOpen?: () => void;
}

export function TextEditor({
  ref,
  defaultValue,
  onChange,
  ariaLabel,
  placeholder,
  error,
  disabled = false,
  canInsertImage = false,
  onImagePickerOpen,
}: TextEditorProps) {
  const errorId = useId();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [imagePickerIntent, setImagePickerIntent] = useState<ImagePickerIntent | null>(null);

  const extensionList = canInsertImage ? RICH_TEXT_EXTENSION_LIST : TEXT_EXTENSION_LIST;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: placeholder
      ? [
          ...extensionList,
          Placeholder.configure({ placeholder, emptyEditorClass: styles.placeholder }),
        ]
      : extensionList,
    content: defaultValue,
    editable: !disabled,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': ariaLabel,
        ...(error ? { 'aria-invalid': 'true', 'aria-describedby': errorId } : {}),
        class: styles.content,
      },
      handleKeyDown: (_view, event) => {
        if (!event.altKey || event.key !== 'F10') return false;

        toolbarRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
        return true;
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.isEmpty ? null : (currentEditor.getJSON() as RichTextDocument));
    },
  });

  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  useImperativeHandle(
    ref,
    () => ({
      selectImage: (media: MediaPickerItem) => {
        if (!editor) return;

        const imageAttributes = { src: media.url, alt: media.title ?? '' };
        if (imagePickerIntent === 'replace') {
          editor
            .chain()
            .focus()
            .updateAttributes('image', { ...imageAttributes, width: null, height: null })
            .run();
          return;
        }

        editor.chain().focus().setImage(imageAttributes).run();
      },
    }),
    [editor, imagePickerIntent],
  );

  function handleImagePickerOpen(intent: ImagePickerIntent) {
    setImagePickerIntent(intent);
    onImagePickerOpen?.();
  }

  return (
    <div className={styles.root}>
      <div className={styles.frame} data-disabled={disabled || undefined}>
        {editor && (
          <TextEditorToolbar
            ref={toolbarRef}
            editor={editor}
            disabled={disabled}
            onImagePickerOpen={handleImagePickerOpen}
          />
        )}
        <EditorContent editor={editor} />
      </div>

      {error && (
        <span id={errorId} role="alert" className={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
}
