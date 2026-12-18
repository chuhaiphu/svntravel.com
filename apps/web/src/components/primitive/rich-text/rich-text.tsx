import type { RichTextDocument } from '@svntravel/contract';
import type { Mark } from '@tiptap/pm/model';
import { renderToReactElement } from '@tiptap/static-renderer/pm/react';
import type { ReactNode } from 'react';

import { generateClassNames } from '@/utils/generator/generate-class-names';
import { isOffSiteUrl } from '@/utils/predicate/is-off-site-url';

import { RICH_TEXT_EXTENSION_LIST } from './rich-text-extension-list';
import styles from './rich-text.module.css';

export interface RichTextClassNames {
  root?: string;
}

interface RichTextProps {
  document: RichTextDocument;
  classNames?: RichTextClassNames;
}

interface LinkMarkProps {
  mark: Mark;
  children?: ReactNode;
}

function LinkMark({ mark, children }: LinkMarkProps) {
  const href = String(mark.attrs.href);
  const isOffSite = isOffSiteUrl(href);

  return isOffSite ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <a href={href}>{children}</a>
  );
}

export function RichText({ document, classNames }: RichTextProps) {
  const contentElement = renderToReactElement({
    content: document,
    extensions: RICH_TEXT_EXTENSION_LIST,
    options: { markMapping: { link: LinkMark } },
  });

  return (
    <div className={generateClassNames(classNames?.root, styles.root)}>{contentElement}</div>
  );
}
