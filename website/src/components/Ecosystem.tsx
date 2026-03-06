import type { LucideProps } from "lucide-react";
import {
  MessageSquare,
  CalendarClock,
  Puzzle,
  Code2,
  Server,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
const ITEMS: Array<{
  key: string;
  icon: React.ComponentType<LucideProps>;
  label: string;
}> = [
  { key: "imessage", icon: MessageSquare, label: "iMessage" },
  { key: "discord", icon: MessageSquare, label: "Discord" },
  { key: "dingtalk", icon: MessageSquare, label: "DingTalk" },
  { key: "feishu", icon: MessageSquare, label: "Feishu" },
  { key: "qq", icon: MessageSquare, label: "QQ" },
  { key: "agentscope", icon: Puzzle, label: "AgentScope" },
  { key: "python", icon: Code2, label: "Python" },
  { key: "cron", icon: CalendarClock, label: "Cron" },
  { key: "api", icon: Server, label: "HTTP API" },
  { key: "skills", icon: Zap, label: "Skills" },
];

interface EcosystemProps {
  delay?: number;
}

export function Ecosystem({ delay = 0 }: EcosystemProps) {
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
          margin: "0 0 var(--space-1)",
          fontSize: "1.375rem",
          fontWeight: 600,
          color: "var(--text)",
        }}
      >
        Ecosystem
      </h2>
      <p
        style={{
          margin: "0 0 var(--space-5)",
          fontSize: "0.9375rem",
          color: "var(--text-muted)",
        }}
      >
        Channels, Skills, and more
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "var(--space-2)",
        }}
      >
        {ITEMS.map(({ key, icon: Icon, label }) => (
          <span
            key={key}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-1)",
              padding: "var(--space-1) var(--space-2)",
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "9999px",
              fontSize: "0.875rem",
              color: "var(--text)",
            }}
          >
            <Icon size={16} strokeWidth={1.5} aria-hidden />
            {label}
          </span>
        ))}
      </div>
    </motion.section>
  );
}
