import styles from './page-placeholder.module.css';

interface PagePlaceholderProps {
  // The screen's name, e.g. "Lịch hẹn".
  title: string;
  // BRD workflow code, e.g. "WF-03-01".
  workflow?: string;
  // Delivery milestone, e.g. "M4".
  month?: string;
  // Optional one-line description of what the screen will do.
  note?: string;
}

/**
 * Shared placeholder body for not-yet-built routes.
 * One component so every stub screen looks identical and carries its BRD/milestone tags — replaced by the real screen when its month lands.
 */
export function PagePlaceholder({ title, workflow, month, note }: PagePlaceholderProps) {
  return (
    <section className={styles.placeholder}>
      <span className={styles.badge}>In development</span>
      <h1 className={styles.title}>{title}</h1>
      {(workflow || month) && (
        <div className={styles.meta}>
          {workflow && <code className={styles.tag}>{workflow}</code>}
          {month && <code className={styles.tag}>{month}</code>}
        </div>
      )}
      {note && <p className={styles.note}>{note}</p>}
    </section>
  );
}
