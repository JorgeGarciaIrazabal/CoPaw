import {
  Layout,
  Menu,
  Button,
  Badge,
  Modal,
  Spin,
  Tooltip,
  type MenuProps,
} from "antd";
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  MessageSquare,
  Radio,
  Zap,
  MessageCircle,
  Wifi,
  UsersRound,
  CalendarClock,
  Activity,
  Sparkles,
  Briefcase,
  Cpu,
  Box,
  Globe,
  Settings,
  Plug,
  PanelLeftClose,
  PanelLeftOpen,
  Copy,
  Check,
} from "lucide-react";
import api from "../api";

const { Sider } = Layout;

const PYPI_URL = "https://pypi.org/pypi/copaw/json";

const DEFAULT_OPEN_KEYS = [
  "chat-group",
  "control-group",
  "agent-group",
  "settings-group",
];

const KEY_TO_PATH: Record<string, string> = {
  chat: "/chat",
  channels: "/channels",
  sessions: "/sessions",
  "cron-jobs": "/cron-jobs",
  heartbeat: "/heartbeat",
  skills: "/skills",
  mcp: "/mcp",
  workspace: "/workspace",
  models: "/models",
  environments: "/environments",
  "agent-config": "/agent-config",
};

const UPDATE_MD = `### How to update CoPaw

To update CoPaw, use the method matching your installation type:

1. If installed via one-line script, re-run the installer to upgrade.

2. If installed via pip, run:

\`\`\`
pip install --upgrade copaw
\`\`\`

3. If installed from source, pull the latest code and reinstall:

\`\`\`
cd CoPaw
git pull origin main
pip install -e .
\`\`\`

4. If using Docker, pull the latest image and restart the container:

\`\`\`
docker pull agentscope/copaw:latest
docker run -p 127.0.0.1:8088:8088 -v copaw-data:/app/working agentscope/copaw:latest
\`\`\`

After upgrading, restart the service with \`copaw app\`.`;

interface SidebarProps {
  selectedKey: string;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [text]);

  return (
    <Tooltip title={copied ? "Copied!" : "Copy"}>
      <Button
        type="text"
        size="small"
        icon={copied ? <Check size={13} /> : <Copy size={13} />}
        onClick={handleCopy}
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          color: copied ? "#52c41a" : "#999",
          transition: "color 0.2s",
        }}
      />
    </Tooltip>
  );
}

export default function Sidebar({ selectedKey }: SidebarProps) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [openKeys, setOpenKeys] = useState<string[]>(DEFAULT_OPEN_KEYS);
  const [version, setVersion] = useState<string>("");
  const [latestVersion, setLatestVersion] = useState<string>("");
  const [allVersions, setAllVersions] = useState<string[]>([]);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateMarkdown, setUpdateMarkdown] = useState<string>("");

  useEffect(() => {
    if (!collapsed) {
      setOpenKeys(DEFAULT_OPEN_KEYS);
    }
  }, [collapsed]);

  useEffect(() => {
    api
      .getVersion()
      .then((res) => setVersion(res?.version ?? ""))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(PYPI_URL)
      .then((res) => res.json())
      .then((data) => {
        const releases = data?.releases ?? {};
        const versions = Object.keys(releases);
        const latest =
          versions[versions.length - 1] ?? data?.info?.version ?? "";
        setAllVersions(versions);
        setLatestVersion(latest);
      })
      .catch(() => {});
  }, []);

  const hasUpdate =
    version &&
    allVersions.length > 0 &&
    allVersions.includes(version) &&
    version !== latestVersion;

  const handleOpenUpdateModal = () => {
    setUpdateMarkdown("");
    setUpdateModalOpen(true);
    const url = "https://copaw.agentscope.io/docs/faq.en.md";
    fetch(url, { cache: "no-cache" })
      .then((res) => (res.ok ? res.text() : Promise.reject()))
      .then((text) => {
        const enPattern = /###\s*How to update CoPaw[\s\S]*?(?=\n###|$)/;
        const match = text.match(enPattern);
        setUpdateMarkdown(match ? match[0].trim() : UPDATE_MD);
      })
      .catch(() => {
        setUpdateMarkdown(UPDATE_MD);
      });
  };

  const menuItems: MenuProps["items"] = [
    {
      key: "chat-group",
      label: "Chat",
      icon: <MessageSquare size={16} />,
      children: [
        {
          key: "chat",
          label: "Chat",
          icon: <MessageCircle size={16} />,
        },
      ],
    },
    {
      key: "control-group",
      label: "Control",
      icon: <Radio size={16} />,
      children: [
        { key: "channels", label: "Channels", icon: <Wifi size={16} /> },
        {
          key: "sessions",
          label: "Sessions",
          icon: <UsersRound size={16} />,
        },
        {
          key: "cron-jobs",
          label: "Cron Jobs",
          icon: <CalendarClock size={16} />,
        },
        {
          key: "heartbeat",
          label: "Heartbeat",
          icon: <Activity size={16} />,
        },
      ],
    },
    {
      key: "agent-group",
      label: "Agent",
      icon: <Zap size={16} />,
      children: [
        {
          key: "workspace",
          label: "WorkSpace",
          icon: <Briefcase size={16} />,
        },
        { key: "skills", label: "Skills", icon: <Sparkles size={16} /> },
        { key: "mcp", label: "MCP", icon: <Plug size={16} /> },
        {
          key: "agent-config",
          label: "Configuration",
          icon: <Settings size={16} />,
        },
      ],
    },
    {
      key: "settings-group",
      label: "Settings",
      icon: <Cpu size={16} />,
      children: [
        { key: "models", label: "Models", icon: <Box size={16} /> },
        {
          key: "environments",
          label: "Environments",
          icon: <Globe size={16} />,
        },
      ],
    },
  ];

  return (
    <Sider
      collapsed={collapsed}
      onCollapse={setCollapsed}
      width={260}
      style={{
        background: "#fff",
        borderRight: "1px solid #f0f0f0",
        overflow: "auto",
        height: "100vh",
      }}
    >
      <div
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 12,
        }}
      >
        {!collapsed && (
          <>
            <img
              src="/logo.png"
              alt="CoPaw"
              style={{ height: 32, width: "auto" }}
            />
            {version && (
              <Badge dot={!!hasUpdate} color="red" offset={[2, 4]}>
                <span
                  style={{
                    fontSize: 12,
                    color: "#615ced",
                    fontWeight: 600,
                    lineHeight: 1,
                    cursor: hasUpdate ? "pointer" : "default",
                  }}
                  onClick={() => hasUpdate && handleOpenUpdateModal()}
                >
                  v{version}
                </span>
              </Badge>
            )}
          </>
        )}
        <Button
          type="text"
          icon={
            collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )
          }
          onClick={() => setCollapsed(!collapsed)}
          style={{ margin: "auto", color: "#615ced" }}
        />
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        openKeys={openKeys}
        onOpenChange={(keys) => setOpenKeys(keys as string[])}
        onClick={({ key }) => {
          const path = KEY_TO_PATH[String(key)];
          if (path) navigate(path);
        }}
        items={menuItems}
      />

      <Modal
        open={updateModalOpen}
        onCancel={() => setUpdateModalOpen(false)}
        title={
          <h3 style={{ color: "#615ced" }}>
            New version available: v{latestVersion}
          </h3>
        }
        width={680}
        footer={[
          <Button
            key="releases"
            type="primary"
            onClick={() =>
              window.open(
                "https://github.com/agentscope-ai/CoPaw/releases",
                "_blank",
              )
            }
            style={{ background: "#615ced", borderColor: "#615ced" }}
          >
            View Releases
          </Button>,
          <Button key="close" onClick={() => setUpdateModalOpen(false)}>
            Close
          </Button>,
        ]}
      >
        <div
          style={{
            maxHeight: 480,
            overflowY: "auto",
            padding: "8px 4px",
            minHeight: 120,
          }}
        >
          {!updateMarkdown ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: 120,
              }}
            >
              <Spin />
            </div>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ className, children, ...props }) {
                  const isBlock =
                    className?.startsWith("language-") ||
                    String(children).includes("\n");
                  if (isBlock) {
                    return (
                      <pre
                        style={{
                          position: "relative",
                          background: "#f5f5f5",
                          border: "1px solid #e8e8e8",
                          borderRadius: 6,
                          padding: "12px 40px 12px 16px",
                          overflowX: "auto",
                          margin: "8px 0",
                        }}
                      >
                        <CopyButton text={String(children)} />
                        <code
                          style={{ fontFamily: "monospace", fontSize: 13 }}
                          {...props}
                        >
                          {children}
                        </code>
                      </pre>
                    );
                  }
                  return (
                    <code
                      style={{
                        background: "#f5f5f5",
                        borderRadius: 3,
                        padding: "1px 5px",
                        fontFamily: "monospace",
                        fontSize: 13,
                      }}
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
              }}
            >
              {updateMarkdown}
            </ReactMarkdown>
          )}
        </div>
      </Modal>
    </Sider>
  );
}
