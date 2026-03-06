const AGENTSCOPE_ORG = "https://github.com/agentscope-ai";
const AGENTSCOPE_REPO = "https://github.com/agentscope-ai/agentscope";
const AGENTSCOPE_RUNTIME =
  "https://github.com/agentscope-ai/agentscope-runtime";
const REME_REPO = "https://github.com/agentscope-ai/ReMe";
const OPENCLAW_URL = "https://openclaw.ai/";
const ANTHROPIC_SKILLS_URL =
  "https://github.com/anthropics/skills?tab=readme-ov-file";

export function Footer() {
  return (
    <footer
      style={{
        marginTop: "auto",
        padding: "var(--space-4) var(--space-4)",
        borderTop: "1px solid var(--border)",
        textAlign: "center",
        fontSize: "0.875rem",
        color: "var(--text-muted)",
      }}
    >
      <div style={{ marginBottom: "var(--space-2)" }}>
        CoPaw — Works for you, grows with you
      </div>
      <div style={{ fontSize: "0.8125rem", opacity: 0.9 }}>
        Built by{" "}
        <a
          href={AGENTSCOPE_ORG}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          AgentScope team
        </a>
        {" "}with{" "}
        <a
          href={AGENTSCOPE_REPO}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          AgentScope
        </a>
        ,{" "}
        <a
          href={AGENTSCOPE_RUNTIME}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          AgentScope Runtime
        </a>
        , and{" "}
        <a
          href={REME_REPO}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          ReMe
        </a>
        .
      </div>
      <div
        style={{
          marginTop: "var(--space-3)",
          fontSize: "0.8125rem",
          opacity: 0.85,
        }}
      >
        Partly inspired by{" "}
        <a
          href={OPENCLAW_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          OpenClaw
        </a>
        {" · "}
        Thanks to{" "}
        <a
          href={ANTHROPIC_SKILLS_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          anthropics/skills
        </a>
        {" "}for the Agent Skills spec and examples.
      </div>
    </footer>
  );
}
