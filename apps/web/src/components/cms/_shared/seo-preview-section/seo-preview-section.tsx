import type { RichTextDocument } from '@svntravel/contract';

import { SEO_DESCRIPTION_LENGTH_MAX } from '@/constants/site-setting-constants';
import { formatRichTextExcerpt } from '@/utils/formatter/format-rich-text-excerpt';

import styles from './seo-preview-section.module.css';

interface SeoPreviewSectionProps {
  title: string;
  content: RichTextDocument | null;
  url: string;
}

export function SeoPreviewSection({ title, content, url }: SeoPreviewSectionProps) {
  const description = formatRichTextExcerpt(content, SEO_DESCRIPTION_LENGTH_MAX);

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Search preview</h2>

      <div className={styles.result}>
        <span className={styles.url}>{url}</span>
        <span className={styles.title}>{title}</span>
        <p className={styles.description}>{description}</p>
      </div>
    </section>
  );
}
