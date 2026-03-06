import type { LucideProps } from "lucide-react";
import { MessageSquare, Lock, Puzzle } from "lucide-react";
import { motion } from "motion/react";

const items: Array<{
  key: string;
  icon: React.ComponentType<LucideProps>;
  title: string;
  desc: string;
}> = [
  {
    key: "channels",
    icon: MessageSquare,
    title: "Every channel",
    desc: "DingTalk, Feishu, QQ, Discord, iMessage, and more — one assistant, connect as you need.",
  },
  {
    key: "private",
    icon: Lock,
    title: "Under your control",
    desc: "Memory and personalization under your control. Deploy locally or in the cloud; scheduled reminders and collaboration to any channel.",
  },
  {
    key: "skills",
    icon: Puzzle,
    title: "Skills",
    desc: "Built-in Cron; custom skills in your workspace, auto-loaded.",
  },
];

interface FeaturesProps {
  delay?: number;
}

export function Features({ delay = 0 }: FeaturesProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      style={{
        margin: "0 auto",
        maxWidth: "var(--container)",
        padding: "var(--space-6) var(--space-4)",
        textAlign: "center",
      }}
    >
      <h2
        style={{
          margin: "0 0 var(--space-5)",
          fontSize: "1.375rem",
          fontWeight: 600,
          color: "var(--text)",
        }}
      >
        Key capabilities
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))",
          gap: "var(--space-4)",
        }}
      >
        {items.map(({ key, icon: Icon, title, desc }) => (
          <div
            key={key}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "0.5rem",
              padding: "var(--space-4)",
            }}
          >
            <div
              style={{
                marginBottom: "var(--space-2)",
                color: "var(--text)",
              }}
            >
              <Icon size={22} strokeWidth={1.5} aria-hidden />
            </div>
            <h3
              style={{
                margin: "0 0 var(--space-1)",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--text)",
              }}
            >
              {title}
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: "0.875rem",
                lineHeight: 1.55,
                color: "var(--text-muted)",
              }}
            >
              {desc}
            </p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
