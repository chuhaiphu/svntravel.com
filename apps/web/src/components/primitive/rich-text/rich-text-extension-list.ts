import {
  ALIGN_LIST,
  HEADING_LEVEL_LIST,
  richTextLinkHrefField,
  trimToNull,
} from '@svntravel/contract';
import { fromString, mergeAttributes, ResizableNodeView } from '@tiptap/core';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import type { DOMOutputSpec } from '@tiptap/pm/model';
import StarterKit from '@tiptap/starter-kit';

const FIGURE_IMAGE_SELECTOR = ':scope > img[src]:not([src^="data:"])';

const ContentImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'center',
        renderHTML: (attributes) => ({ 'data-align': attributes.align }),
        parseHTML: (element) => element.getAttribute('data-align'),
      },
      caption: {
        default: null,
        rendered: false,
      },
    };
  },

  parseHTML() {
    return [
      ...(this.parent?.() ?? []),
      {
        tag: 'figure',
        getAttrs: (element) => {
          const imageElementList = element.querySelectorAll(FIGURE_IMAGE_SELECTOR);
          if (imageElementList.length !== 1) return false;

          const [imageElement] = imageElementList;
          return {
            src: imageElement.getAttribute('src'),
            alt: imageElement.getAttribute('alt'),
            title: imageElement.getAttribute('title'),
            width: fromString(imageElement.getAttribute('width')),
            height: fromString(imageElement.getAttribute('height')),
            align: imageElement.getAttribute('data-align') ?? undefined,
            caption: trimToNull(
              element.querySelector(':scope > figcaption')?.textContent ?? '',
            ),
          };
        },
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const imageSpec: DOMOutputSpec = [
      'img',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes),
    ];
    const { caption } = node.attrs;

    return caption ? ['figure', {}, imageSpec, ['figcaption', {}, caption]] : imageSpec;
  },

  addNodeView() {
    return ({ node, getPos, HTMLAttributes, editor }) => {
      const imageElement = document.createElement('img');
      Object.entries(HTMLAttributes).forEach(([key, value]) => {
        if (value == null || key === 'width' || key === 'height') return;
        imageElement.setAttribute(key, String(value));
      });

      const nodeView = new ResizableNodeView({
        element: imageElement,
        editor,
        node,
        getPos,
        onCommit: (width, height) => {
          const pos = getPos();
          if (pos === undefined) return;

          editor
            .chain()
            .setNodeSelection(pos)
            .updateAttributes('image', { width, height })
            .run();
        },
        onUpdate: (updatedNode) => updatedNode.sameMarkup(node),
        options: { min: { width: 64 }, preserveAspectRatio: true },
      });

      if (node.attrs.caption) {
        const captionElement = document.createElement('div');
        captionElement.dataset.caption = '';
        captionElement.textContent = node.attrs.caption;
        nodeView.dom.append(captionElement);
      }

      return nodeView;
    };
  },
}).configure({ HTMLAttributes: { loading: 'lazy', decoding: 'async' } });

export const TEXT_EXTENSION_LIST = [
  StarterKit.configure({
    heading: { levels: [...HEADING_LEVEL_LIST] },
    code: false,
    codeBlock: false,
    link: false,
  }),
  Link.extend({
    addAttributes() {
      return {
        href: { default: null, parseHTML: (element) => element.getAttribute('href') },
      };
    },
  }).configure({
    openOnClick: false,
    defaultProtocol: 'https',
    isAllowedUri: (url) => richTextLinkHrefField.safeParse(url).success,
  }),
  Highlight,
  TextAlign.configure({ types: ['heading', 'paragraph'], alignments: [...ALIGN_LIST] }),
];

export const RICH_TEXT_EXTENSION_LIST = [...TEXT_EXTENSION_LIST, ContentImage];
