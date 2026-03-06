import { useState, useCallback, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Terminal, Copy, Cloud, Star, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import type { SiteConfig } from "../config";

const DOCKER_IMAGE = "agentscope/copaw:latest";

const COMMANDS = {
  pip: ["pip install copaw", "copaw init --defaults", "copaw app"],
  unix: [
    "curl -fsSL https://copaw.agentscope.io/install.sh | bash",
    "copaw init --defaults",
    "copaw app",
  ],
  windows: [
    "irm https://copaw.agentscope.io/install.ps1 | iex",
    "copaw init --defaults",
    "copaw app",
  ],
  docker: [
    `docker pull ${DOCKER_IMAGE}`,
    `docker run -p 127.0.0.1:8088:8088 -v copaw-data:/app/working ${DOCKER_IMAGE}`,
  ],
} as const;

const ECS_DEPLOY_URL =
  "https://computenest.console.aliyun.com/service/instance/create/cn-hangzhou?type=user&ServiceId=service-1ed84201799f40879884";
const ECS_DOC_URL = "https://developer.aliyun.com/article/1713682";

const TABS = ["pip", "unix", "windows", "docker", "aliyun"] as const;
type OsTab = (typeof TABS)[number];

const TAB_LABELS: Record<OsTab, { full: string; short: string }> = {
  pip: { full: "pip install (recommended)", short: "pip" },
  unix: { full: "macOS / Linux (Beta)", short: "Mac/Linux" },
  windows: { full: "Windows (Beta)", short: "Windows" },
  docker: { full: "Docker", short: "Docker" },
  aliyun: { full: "Alibaba Cloud ECS", short: "Alibaba Cloud" },
};

const OPTION_LABELS: Record<OsTab, string> = {
  pip: "pip install",
  unix: "One-click: uv creates venv & installs, no Python needed",
  windows: "One-click: uv creates venv & installs, no Python needed",
  docker: "Docker image (Docker Hub; ACR optional in China)",
  aliyun: "Deploy on Alibaba Cloud ECS",
};

interface QuickStartProps {
  config: SiteConfig;
  delay?: number;
}

export function QuickStart({ config, delay = 0 }: QuickStartProps) {
  const [activeTab, setActiveTab] = useState<OsTab>("pip");
  const [copied, setCopied] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const docsBase = config.docsPath.replace(/\/$/, "") || "/docs";
  const channelsDocPath = `${docsBase}/channels`;

  const isAliyun = activeTab === "aliyun";
  const isDocker = activeTab === "docker";
  const lines = isAliyun ? [] : COMMANDS[activeTab];
  const fullCommand = lines.join("\n");

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    const check = () => setHasOverflow(el.scrollWidth > el.clientWidth);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(fullCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [fullCommand]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      style={{
        margin: "0 auto",
        maxWidth: "var(--container)",
        width: "100%",
        minWidth: 0,
        padding: "var(--space-6) var(--space-4) var(--space-8)",
        textAlign: "center",
        overflow: "hidden",
      }}
    >
      <h2
        style={{
          margin: "0 0 var(--space-4)",
          fontSize: "1.375rem",
          fontWeight: 600,
          color: "var(--text)",
        }}
      >
        Quick start
      </h2>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-4)",
          maxWidth: "28rem",
          margin: "0 auto",
          minWidth: 0,
        }}
      >
        <div className="quickstart-card">
          <div className="quickstart-tabs">
            {TABS.map((tab) => {
              const { full: fullTitle, short: shortLabel } = TAB_LABELS[tab];
              const BadgeIcon =
                tab === "pip"
                  ? Star
                  : tab === "unix" || tab === "windows"
                  ? TriangleAlert
                  : null;
              return (
                <button
                  key={tab}
                  type="button"
                  className={`quickstart-tab${
                    tab === "aliyun" ? " quickstart-tab--cloud" : ""
                  }`}
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  title={fullTitle}
                >
                  <span className="quickstart-tab-label">{shortLabel}</span>
                  {BadgeIcon ? (
                    <BadgeIcon
                      className="quickstart-tab-icon"
                      size={12}
                      strokeWidth={2}
                      aria-hidden
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "var(--space-2)",
              marginBottom: "var(--space-3)",
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-2)",
                minWidth: 0,
                flex: "1 1 0",
                overflow: "hidden",
              }}
            >
              <span style={{ flexShrink: 0 }}>
                {isAliyun ? (
                  <Cloud
                    size={18}
                    strokeWidth={1.5}
                    color="var(--text-muted)"
                  />
                ) : (
                  <Terminal
                    size={18}
                    strokeWidth={1.5}
                    color="var(--text-muted)"
                  />
                )}
              </span>
              <span
                className="quickstart-option-desc"
                title={
                  activeTab === "unix" || activeTab === "windows"
                    ? OPTION_LABELS[activeTab]
                    : undefined
                }
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--text-muted)",
                }}
              >
                {OPTION_LABELS[activeTab]}
              </span>
            </div>
            {!isAliyun && (
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy"
                title="Copy"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "var(--space-1)",
                  padding: "var(--space-1) var(--space-2)",
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: "0.375rem",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <Copy size={14} strokeWidth={1.5} aria-hidden />
                <span>
                  {copied ? "Copied" : "Copy"}
                </span>
              </button>
            )}
          </div>
          <div style={{ position: "relative", minWidth: 0 }}>
            {isAliyun ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "var(--space-2)",
                  justifyContent: "center",
                }}
              >
                <a
                  href={ECS_DEPLOY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quickstart-ecs-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "var(--space-2) var(--space-4)",
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    color: "var(--text)",
                    background: "var(--border)",
                    border: "1px solid var(--border)",
                    borderRadius: "0.375rem",
                    cursor: "pointer",
                    textDecoration: "none",
                  }}
                >
                  Deployment link
                </a>
                <a
                  href={ECS_DOC_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="quickstart-ecs-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "var(--space-2) var(--space-4)",
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    color: "var(--text)",
                    background: "var(--border)",
                    border: "1px solid var(--border)",
                    borderRadius: "0.375rem",
                    cursor: "pointer",
                    textDecoration: "none",
                  }}
                >
                  Guide
                </a>
              </div>
            ) : (
              <>
                <div
                  ref={scrollRef}
                  style={{
                    overflowX: "auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--space-1)",
                    scrollbarGutter: "stable",
                    minWidth: 0,
                  }}
                >
                  {lines.map((line) => (
                    <div
                      key={line}
                      style={{
                        fontFamily: "ui-monospace, monospace",
                        fontSize: "0.8125rem",
                        color: "var(--text)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
                {hasOverflow && (
                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      bottom: 0,
                      width: "3rem",
                      background:
                        "linear-gradient(to left, var(--surface) 0%, transparent)",
                      pointerEvents: "none",
                    }}
                  />
                )}
              </>
            )}
          </div>
          <p
            style={{
              margin: "var(--space-3) 0 0",
              fontSize: "0.8125rem",
              color: "var(--text-muted)",
              lineHeight: 1.5,
            }}
          >
            Install → init → start. Configure channels to use CoPaw on DingTalk, Feishu, QQ, etc. See{" "}
            <Link
              to={channelsDocPath}
              style={{
                color: "inherit",
                textDecoration: "underline",
              }}
            >
              docs
            </Link>
            .
          </p>
        </div>
      </div>
    </motion.section>
  );
}
