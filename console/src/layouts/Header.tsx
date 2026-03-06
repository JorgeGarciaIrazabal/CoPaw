import { Layout, Space } from "antd";
import {
  FileTextOutlined,
  BookOutlined,
  QuestionCircleOutlined,
  GithubOutlined,
} from "@ant-design/icons";
import { Button, Tooltip } from "@agentscope-ai/design";

const { Header: AntHeader } = Layout;

// Navigation URLs
const NAV_URLS = {
  docs: "https://copaw.agentscope.io/docs/intro",
  faq: "https://copaw.agentscope.io/docs/faq",
  changelog: "https://github.com/agentscope-ai/CoPaw/releases",
  github: "https://github.com/agentscope-ai/CoPaw",
} as const;

const keyToLabel: Record<string, string> = {
  chat: "Chat",
  channels: "Channels",
  sessions: "Sessions",
  "cron-jobs": "Cron Jobs",
  heartbeat: "Heartbeat",
  skills: "Skills",
  mcp: "MCP",
  "agent-config": "Configuration",
  workspace: "WorkSpace",
  models: "Models",
  environments: "Environments",
};

interface HeaderProps {
  selectedKey: string;
}

export default function Header({ selectedKey }: HeaderProps) {
  const handleNavClick = (url: string) => {
    if (url) {
      window.open(url, "_blank");
    }
  };

  return (
    <AntHeader
      style={{
        height: 64,
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff",
        borderBottom: "1px solid #f0f0f0",
      }}
    >
      <span style={{ fontSize: 18, fontWeight: 500 }}>
        {keyToLabel[selectedKey] || "Chat"}
      </span>
      <Space size="middle">
        <Tooltip title="Changelog">
          <Button
            icon={<FileTextOutlined />}
            type="text"
            onClick={() => handleNavClick(NAV_URLS.changelog)}
          >
            Changelog
          </Button>
        </Tooltip>
        <Tooltip title="Doc">
          <Button
            icon={<BookOutlined />}
            type="text"
            onClick={() => handleNavClick(NAV_URLS.docs)}
          >
            Doc
          </Button>
        </Tooltip>
        <Tooltip title="FAQ">
          <Button
            icon={<QuestionCircleOutlined />}
            type="text"
            onClick={() => handleNavClick(NAV_URLS.faq)}
          >
            FAQ
          </Button>
        </Tooltip>
        <Tooltip title="GitHub">
          <Button
            icon={<GithubOutlined />}
            type="text"
            onClick={() => handleNavClick(NAV_URLS.github)}
          >
            GitHub
          </Button>
        </Tooltip>
      </Space>
    </AntHeader>
  );
}
