/**
 * Brand story: Why CoPaw? Name explanation in a quiet, emotional corner.
 */
import { motion } from "motion/react";

interface BrandStoryProps {
  delay?: number;
}

export function BrandStory({ delay = 0 }: BrandStoryProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      style={{
        margin: "0 auto",
        maxWidth: "var(--container)",
        padding: "var(--space-6) var(--space-4)",
        textAlign: "center",
      }}
    >
      <div
        style={{
          maxWidth: "28rem",
          margin: "0 auto",
          padding: "var(--space-4)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <h2
          style={{
            margin: "0 0 var(--space-3)",
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--text-muted)",
            letterSpacing: "0.02em",
          }}
        >
          Why CoPaw?
        </h2>
        <p
          style={{
            margin: "0 0 var(--space-2)",
            fontSize: "0.9375rem",
            color: "var(--text)",
            lineHeight: 1.7,
          }}
        >
          CoPaw represents both a Co Personal Agent Workstation and a "co-paw"—a partner always by your side.
        </p>
        <p
          style={{
            margin: 0,
            fontSize: "0.9375rem",
            color: "var(--text-muted)",
            lineHeight: 1.7,
          }}
        >
          More than just a cold tool, CoPaw is a warm "little paw" always ready to lend a hand (or a paw!). It is the ultimate teammate for your digital life.
        </p>
      </div>
    </motion.section>
  );
}
