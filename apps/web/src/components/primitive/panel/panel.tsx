import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './panel.module.css';

export type PanelHeadingLevel = 2 | 3;

const HEADING_LEVEL_CLASS: Record<PanelHeadingLevel, string> = {
  2: styles.level2,
  3: styles.level3,
};

export interface PanelClassNames {
  header?: string;
}

interface BasePanelProps {
  children: ReactNode;
}

export type PanelPlainProps = BasePanelProps & {
  icon?: never;
  title?: never;
  controls?: never;
  headingLevel?: never;
  classNames?: never;
};

export type PanelHeadedProps = BasePanelProps & {
  icon?: IconType;
  title: ReactNode;
  controls?: ReactNode;
  headingLevel?: PanelHeadingLevel;
  classNames?: PanelClassNames;
};

export type PanelProps = PanelPlainProps | PanelHeadedProps;

export function Panel(props: PanelProps) {
  if (props.title === undefined) return <div className={styles.panel}>{props.children}</div>;

  const { icon: Icon, title, controls, headingLevel = 2, classNames, children } = props;
  const HeadingTag = headingLevel === 3 ? 'h3' : 'h2';

  return (
    <section className={styles.panel}>
      <header className={generateClassNames(classNames?.header, styles.header)}>
        <div className={generateClassNames(styles.heading, HEADING_LEVEL_CLASS[headingLevel])}>
          {Icon && <Icon className={styles.icon} aria-hidden />}
          <HeadingTag className={styles.title}>{title}</HeadingTag>
        </div>

        {controls && <div className={styles.controls}>{controls}</div>}
      </header>

      {children}
    </section>
  );
}
