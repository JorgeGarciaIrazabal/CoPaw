import {
  Share2,
  Lightbulb,
  CheckSquare,
  BookOpen,
  LayoutDashboard,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";

const CATEGORIES: Array<{
  key: string;
  icon: LucideIcon;
  title: string;
  items: string[];
}> = [
  {
    key: "social",
    icon: Share2,
    title: "Social media",
    items: [
      "Daily digest of hot posts from Xiaohongshu, Zhihu, and Reddit based on your interests, with recommendations that improve over time.",
      "Daily summaries of new videos from Bilibili or YouTube by channel or keyword, saving you time browsing.",
      "Analyze your Xiaohongshu or Zhihu account to uncover content patterns and inform what to post next.",
    ],
  },
  {
    key: "creative",
    icon: Lightbulb,
    title: "Creative & building",
    items: [
      "Describe your goal to CoPaw and set it to run overnight; get a working draft by the next day.",
      "From topic selection and material gathering to direction setting, CoPaw supports the full video content workflow.",
    ],
  },
  {
    key: "productivity",
    icon: CheckSquare,
    title: "Productivity",
    items: [
      "Daily digests of newsletters and important emails, delivered to your DingTalk, Feishu or QQ chat.",
      "Contacts surfaced from email and calendar, with natural-language search for people and past interactions.",
      "Log diet and symptoms; CoPaw analyzes and surfaces patterns over time.",
    ],
  },
  {
    key: "research",
    icon: BookOpen,
    title: "Research & learning",
    items: [
      "Track tech and AI company earnings and news; get key points and summaries automatically.",
      "Save links, articles, and posts to a personal knowledge base and reuse them across workflows.",
    ],
  },
  {
    key: "assistant",
    icon: LayoutDashboard,
    title: "Desktop & files",
    items: [
      "Organize and search local files, read and summarize documents; request files in DingTalk, Feishu or QQ and receive them in the current chat.",
    ],
  },
  {
    key: "explore",
    icon: Sparkles,
    title: "Explore more",
    items: [
      "Explore more possibilities—combine Skills and cron into your own agentic app.",
    ],
  },
];

interface UseCasesProps {
  delay?: number;
}

export function UseCases({ delay = 0 }: UseCasesProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="usecases-section"
      style={{
        margin: "0 auto",
        maxWidth: "var(--container)",
        padding: "var(--space-6) var(--space-4)",
      }}
    >
      <h2
        style={{
          margin: "0 0 var(--space-5)",
          fontSize: "1.375rem",
          fontWeight: 600,
          color: "var(--text)",
          textAlign: "center",
        }}
      >
        What you can do with CoPaw
      </h2>
      <div className="usecases-grid">
        {CATEGORIES.map(({ key, icon: Icon, title, items }) => (
          <div key={key} className="usecases-card">
            <div className="usecases-card-header">
              <Icon
                size={22}
                strokeWidth={1.5}
                style={{ flexShrink: 0, color: "var(--text)" }}
                aria-hidden
              />
              <span className="usecases-card-title">{title}</span>
            </div>
            <ul className="usecases-list">
              {items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
