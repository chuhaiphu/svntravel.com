'use client';

import { Select } from '@base-ui/react/select';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { Toolbar } from '@base-ui/react/toolbar';
import { ALIGN_LIST, HEADING_LEVEL_LIST, type RichTextDocument } from '@svntravel/contract';
import { useEditorState, type Editor } from '@tiptap/react';
import type { KeyboardEvent, Ref } from 'react';
import type { IconType } from 'react-icons';
import {
  LuAlignCenter,
  LuAlignLeft,
  LuAlignRight,
  LuBold,
  LuCheck,
  LuChevronDown,
  LuHighlighter,
  LuImagePlus,
  LuItalic,
  LuList,
  LuListOrdered,
  LuMinus,
  LuQuote,
  LuRedo2,
  LuRemoveFormatting,
  LuReplace,
  LuStrikethrough,
  LuTrash2,
  LuUnderline,
  LuUndo2,
} from 'react-icons/lu';

import type { ImagePickerIntent } from '@/components/cms/_shared/text-editor/text-editor';
import { Tooltip } from '@/components/primitive/tooltip/tooltip';

import { AltTextPopover } from './alt-text-popover/alt-text-popover';
import { CaptionPopover } from './caption-popover/caption-popover';
import { LinkPopover } from './link-popover/link-popover';
import styles from './text-editor-toolbar.module.css';

type Align = (typeof ALIGN_LIST)[number];

type TextStyle = 'paragraph' | (typeof HEADING_LEVEL_LIST)[number];

type ImageAttributes = Extract<RichTextDocument['content'][number], { type: 'image' }>['attrs'];

const TEXT_STYLE_OPTION_LIST: { value: TextStyle; label: string }[] = [
  { value: 'paragraph', label: 'Paragraph' },
  ...HEADING_LEVEL_LIST.map((level) => ({ value: level, label: `Heading ${level}` })),
];

const MARK_OPTION_LIST = [
  { name: 'bold', label: 'Bold', icon: LuBold },
  { name: 'italic', label: 'Italic', icon: LuItalic },
  { name: 'underline', label: 'Underline', icon: LuUnderline },
  { name: 'strike', label: 'Strikethrough', icon: LuStrikethrough },
  { name: 'highlight', label: 'Highlight', icon: LuHighlighter },
] as const;

const ALIGN_OPTION_LIST: { value: Align; label: string; icon: IconType }[] = [
  { value: 'left', label: 'Align left', icon: LuAlignLeft },
  { value: 'center', label: 'Align center', icon: LuAlignCenter },
  { value: 'right', label: 'Align right', icon: LuAlignRight },
];

const IMAGE_SIZE_OPTION_LIST = [
  { value: 'small', label: 'Small', width: 320 },
  { value: 'medium', label: 'Medium', width: 480 },
  { value: 'large', label: 'Large', width: 640 },
  { value: 'original', label: 'Original', width: null },
];

interface TextEditorToolbarProps {
  ref: Ref<HTMLDivElement>;
  editor: Editor;
  disabled: boolean;
  onImagePickerOpen: (intent: ImagePickerIntent) => void;
}

export function TextEditorToolbar({
  ref,
  editor,
  disabled,
  onImagePickerOpen,
}: TextEditorToolbarProps) {
  const toolbarState = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      const imageAttributes = currentEditor.isActive('image')
        ? (currentEditor.getAttributes('image') as ImageAttributes)
        : null;
      const textStyle: TextStyle | null = currentEditor.isActive('paragraph')
        ? 'paragraph'
        : (HEADING_LEVEL_LIST.find((level) => currentEditor.isActive('heading', { level })) ??
          null);
      const align: Align =
        imageAttributes?.align ??
        ALIGN_LIST.find((textAlign) => currentEditor.isActive({ textAlign })) ??
        'left';

      return {
        canInsertImage: 'image' in currentEditor.schema.nodes,
        canUndo: currentEditor.can().undo(),
        canRedo: currentEditor.can().redo(),
        textStyle,
        activeMarkNameList: MARK_OPTION_LIST.filter((mark) =>
          currentEditor.isActive(mark.name),
        ).map((mark) => mark.name),
        isBulletList: currentEditor.isActive('bulletList'),
        isOrderedList: currentEditor.isActive('orderedList'),
        isBlockquote: currentEditor.isActive('blockquote'),
        linkHref: currentEditor.isActive('link')
          ? String(currentEditor.getAttributes('link').href)
          : null,
        align,
        image: imageAttributes && {
          alt: imageAttributes.alt ?? '',
          caption: imageAttributes.caption ?? '',
          width: imageAttributes.width,
        },
      };
    },
  });

  function handleTextStyleChange(textStyle: TextStyle | null) {
    if (textStyle === 'paragraph') editor.chain().focus().setParagraph().run();
    else if (textStyle !== null) editor.chain().focus().setHeading({ level: textStyle }).run();
  }

  function handleAlignChange(nextValueList: string[]) {
    const [nextValue] = nextValueList;
    const nextAlign = ALIGN_LIST.find((align) => align === nextValue);
    if (!nextAlign) return;

    if (toolbarState.image)
      editor.chain().focus().updateAttributes('image', { align: nextAlign }).run();
    else if (nextAlign === 'left') editor.chain().focus().unsetTextAlign().run();
    else editor.chain().focus().setTextAlign(nextAlign).run();
  }

  function handleLinkApply(href: string) {
    if (editor.state.selection.empty && !editor.isActive('link')) {
      editor
        .chain()
        .focus()
        .insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] })
        .unsetMark('link')
        .run();
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
  }

  function handleImageSizeChange(nextValueList: string[]) {
    const [nextValue] = nextValueList;
    const imageSizeOption = IMAGE_SIZE_OPTION_LIST.find((option) => option.value === nextValue);
    if (!imageSizeOption) return;

    const { width } = imageSizeOption;
    const nodeElement = editor.view.nodeDOM(editor.state.selection.from);
    const imageElement =
      nodeElement instanceof HTMLElement ? nodeElement.querySelector('img') : null;
    const height =
      width !== null && imageElement?.naturalWidth
        ? Math.round((width * imageElement.naturalHeight) / imageElement.naturalWidth)
        : null;

    editor.chain().focus().updateAttributes('image', { width, height }).run();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && event.currentTarget.contains(event.target as Node)) {
      editor.commands.focus();
    }
  }

  const imageSizeValue = IMAGE_SIZE_OPTION_LIST.find(
    (option) => option.width === toolbarState.image?.width,
  )?.value;

  const alignGroup = (
    <ToggleGroup
      value={[toolbarState.align]}
      onValueChange={handleAlignChange}
      aria-label="Alignment"
      className={styles.group}
    >
      {ALIGN_OPTION_LIST.map(({ value, label, icon: Icon }) => (
        <Tooltip key={value} content={label}>
          <Toolbar.Button
            render={<Toggle value={value} />}
            aria-label={label}
            className={styles.button}
          >
            <Icon aria-hidden />
          </Toolbar.Button>
        </Tooltip>
      ))}
    </ToggleGroup>
  );

  return (
    <Toolbar.Root
      key={toolbarState.image ? 'image' : 'text'}
      ref={ref}
      aria-label="Formatting"
      disabled={disabled}
      className={styles.toolbar}
      onKeyDown={handleKeyDown}
    >
      <Toolbar.Group aria-label="History" className={styles.group}>
        <Tooltip content="Undo">
          <Toolbar.Button
            aria-label="Undo"
            disabled={!toolbarState.canUndo}
            className={styles.button}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <LuUndo2 aria-hidden />
          </Toolbar.Button>
        </Tooltip>
        <Tooltip content="Redo">
          <Toolbar.Button
            aria-label="Redo"
            disabled={!toolbarState.canRedo}
            className={styles.button}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <LuRedo2 aria-hidden />
          </Toolbar.Button>
        </Tooltip>
      </Toolbar.Group>

      <Toolbar.Separator className={styles.separator} />

      {toolbarState.image ? (
        <>
          {alignGroup}

          <Toolbar.Separator className={styles.separator} />

          <Toolbar.Group aria-label="Image" className={styles.group}>
            <AltTextPopover
              alt={toolbarState.image.alt}
              classNames={{ trigger: styles.textButton }}
              onApply={(alt) => editor.chain().focus().updateAttributes('image', { alt }).run()}
            />
            <CaptionPopover
              caption={toolbarState.image.caption}
              classNames={{ trigger: styles.textButton }}
              onApply={(caption) =>
                editor.chain().focus().updateAttributes('image', { caption }).run()
              }
            />

            <ToggleGroup
              value={imageSizeValue ? [imageSizeValue] : []}
              onValueChange={handleImageSizeChange}
              aria-label="Image size"
              className={styles.group}
            >
              {IMAGE_SIZE_OPTION_LIST.map((option) => (
                <Toolbar.Button
                  key={option.value}
                  render={<Toggle value={option.value} />}
                  className={styles.textButton}
                >
                  <span className={styles.label}>{option.label}</span>
                </Toolbar.Button>
              ))}
            </ToggleGroup>

            <Tooltip content="Replace image">
              <Toolbar.Button
                aria-label="Replace image"
                className={styles.button}
                onClick={() => onImagePickerOpen('replace')}
              >
                <LuReplace aria-hidden />
              </Toolbar.Button>
            </Tooltip>
            <Tooltip content="Remove image">
              <Toolbar.Button
                aria-label="Remove image"
                className={styles.button}
                onClick={() => editor.chain().focus().deleteSelection().run()}
              >
                <LuTrash2 aria-hidden />
              </Toolbar.Button>
            </Tooltip>
          </Toolbar.Group>
        </>
      ) : (
        <>
          <Select.Root<TextStyle>
            items={TEXT_STYLE_OPTION_LIST}
            value={toolbarState.textStyle}
            onValueChange={handleTextStyleChange}
          >
            <Toolbar.Button
              render={<Select.Trigger />}
              aria-label="Text style"
              className={styles.select}
            >
              <Select.Value />
              <Select.Icon className={styles.selectIcon}>
                <LuChevronDown aria-hidden />
              </Select.Icon>
            </Toolbar.Button>
            <Select.Portal>
              <Select.Positioner
                alignItemWithTrigger={false}
                align="start"
                collisionAvoidance={{ fallbackAxisSide: 'none' }}
                sideOffset={4}
              >
                <Select.Popup className={styles.selectPopup}>
                  <Select.List className={styles.selectList}>
                    {TEXT_STYLE_OPTION_LIST.map((option) => (
                      <Select.Item
                        key={option.value}
                        value={option.value}
                        className={styles.selectOption}
                      >
                        <Select.ItemText>{option.label}</Select.ItemText>
                        <Select.ItemIndicator className={styles.selectIndicator}>
                          <LuCheck aria-hidden />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>

          <Toolbar.Separator className={styles.separator} />

          <Toolbar.Group aria-label="Text formatting" className={styles.group}>
            {MARK_OPTION_LIST.map(({ name, label, icon: Icon }) => (
              <Tooltip key={name} content={label}>
                <Toolbar.Button
                  render={
                    <Toggle
                      pressed={toolbarState.activeMarkNameList.includes(name)}
                      onPressedChange={() => editor.chain().focus().toggleMark(name).run()}
                    />
                  }
                  aria-label={label}
                  className={styles.button}
                >
                  <Icon aria-hidden />
                </Toolbar.Button>
              </Tooltip>
            ))}
          </Toolbar.Group>

          <Toolbar.Separator className={styles.separator} />

          {alignGroup}

          <Toolbar.Separator className={styles.separator} />

          <Toolbar.Group aria-label="Blocks" className={styles.group}>
            <Tooltip content="Bullet list">
              <Toolbar.Button
                render={
                  <Toggle
                    pressed={toolbarState.isBulletList}
                    onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
                  />
                }
                aria-label="Bullet list"
                className={styles.button}
              >
                <LuList aria-hidden />
              </Toolbar.Button>
            </Tooltip>
            <Tooltip content="Numbered list">
              <Toolbar.Button
                render={
                  <Toggle
                    pressed={toolbarState.isOrderedList}
                    onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
                  />
                }
                aria-label="Numbered list"
                className={styles.button}
              >
                <LuListOrdered aria-hidden />
              </Toolbar.Button>
            </Tooltip>
            <Tooltip content="Quote">
              <Toolbar.Button
                render={
                  <Toggle
                    pressed={toolbarState.isBlockquote}
                    onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
                  />
                }
                aria-label="Quote"
                className={styles.button}
              >
                <LuQuote aria-hidden />
              </Toolbar.Button>
            </Tooltip>
            <Tooltip content="Horizontal line">
              <Toolbar.Button
                aria-label="Horizontal line"
                className={styles.button}
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
              >
                <LuMinus aria-hidden />
              </Toolbar.Button>
            </Tooltip>
          </Toolbar.Group>

          <Toolbar.Separator className={styles.separator} />

          <LinkPopover
            href={toolbarState.linkHref}
            classNames={{ trigger: styles.button }}
            onApply={handleLinkApply}
            onRemove={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}
          />

          <Toolbar.Separator className={styles.separator} />

          {toolbarState.canInsertImage && (
            <>
              <Tooltip content="Insert image">
                <Toolbar.Button
                  aria-label="Insert image"
                  className={styles.button}
                  onClick={() => onImagePickerOpen('insert')}
                >
                  <LuImagePlus aria-hidden />
                </Toolbar.Button>
              </Tooltip>

              <Toolbar.Separator className={styles.separator} />
            </>
          )}

          <Tooltip content="Clear formatting">
            <Toolbar.Button
              aria-label="Clear formatting"
              className={styles.button}
              onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
            >
              <LuRemoveFormatting aria-hidden />
            </Toolbar.Button>
          </Tooltip>
        </>
      )}
    </Toolbar.Root>
  );
}
