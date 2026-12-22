import { ARTICLE_KIND } from '@svntravel/contract';
import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LuArrowLeft } from 'react-icons/lu';

import {
  CMS_ARTICLES_PATH_BY_ARTICLE_KIND,
  ArticleKindPluralDisplay,
} from '@/constants/article-constants';

import styles from './layout.module.css';

const BLOG_LIST_HREF = CMS_ARTICLES_PATH_BY_ARTICLE_KIND[ARTICLE_KIND.BLOG] as Route;

export default function CmsBlogDetailLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Link href={BLOG_LIST_HREF} className={styles.back}>
        <LuArrowLeft aria-hidden />
        {ArticleKindPluralDisplay[ARTICLE_KIND.BLOG]}
      </Link>

      {children}
    </>
  );
}
