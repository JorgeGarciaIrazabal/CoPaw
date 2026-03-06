import styles from "../index.module.less";

interface PageHeaderProps {
  className?: string;
}

export function PageHeader({ className }: PageHeaderProps) {
  return (
    <section className={`${styles.section} ${className || ""}`}>
      <h2 className={styles.sectionTitle}>Environment Variables</h2>
      <p className={styles.sectionDesc}>Configure key-value environment variables for agents and skills.</p>
    </section>
  );
}
