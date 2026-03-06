import styles from "../index.module.less";

interface EmptyStateProps {
  className?: string;
}

export function EmptyState({ className }: EmptyStateProps) {
  return (
    <div className={`${styles.emptyState} ${className || ""}`}>
      <span className={styles.emptyIcon}>📦</span>
      <span>No environment variables configured yet.</span>
    </div>
  );
}
