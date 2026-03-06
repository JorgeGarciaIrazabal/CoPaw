import { Drawer, Form, Input, Switch, Button } from "@agentscope-ai/design";
import type { MCPClientInfo } from "../../../../api/types";
import { useState } from "react";

interface MCPClientDrawerProps {
  open: boolean;
  client: MCPClientInfo | null;
  onClose: () => void;
  onSubmit: (
    key: string,
    values: {
      name: string;
      command?: string;
      enabled?: boolean;
      transport?: "stdio" | "streamable_http" | "sse";
      url?: string;
      headers?: Record<string, string>;
      args?: string[];
      env?: Record<string, string>;
      cwd?: string;
    },
  ) => Promise<boolean>;
  form: any;
}

export function MCPClientDrawer({
  open,
  client,
  onClose,
  onSubmit,
  form,
}: MCPClientDrawerProps) {
  const [submitting, setSubmitting] = useState(false);
  const isEditing = !!client;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const clientData = {
        name: values.name,
        command: values.command,
        enabled: values.enabled ?? true,
        args: values.args ? values.args.split(" ").filter(Boolean) : [],
        env: values.env ? JSON.parse(values.env) : {},
      };

      const key = isEditing ? client.key : values.key;
      const success = await onSubmit(key, clientData);

      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Form validation failed:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      title={isEditing ? "Edit Client" : "Create Client"}
      placement="right"
      onClose={onClose}
      open={open}
      width={600}
      footer={
        <div style={{ textAlign: "right" }}>
          <Button onClick={onClose} style={{ marginRight: 8 }}>
            Cancel
          </Button>
          <Button type="primary" onClick={handleSubmit} loading={submitting}>
            {isEditing ? "Save" : "Create"}
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical">
        {!isEditing && (
          <Form.Item
            name="key"
            label="Key"
            rules={[{ required: true, message: "Key is required" }]}
          >
            <Input placeholder="e.g. my-mcp-server" />
          </Form.Item>
        )}

        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input placeholder="Display name" />
        </Form.Item>

        <Form.Item name="description" label="Description">
          <Input.TextArea
            rows={2}
            placeholder="Optional description"
          />
        </Form.Item>

        <Form.Item
          name="command"
          label="Command"
          rules={[{ required: true, message: "Command is required" }]}
        >
          <Input placeholder="e.g. npx -y @modelcontextprotocol/server-fixture" />
        </Form.Item>

        <Form.Item name="args" label="Arguments" extra="Space-separated arguments">
          <Input placeholder="arg1 arg2" />
        </Form.Item>

        <Form.Item name="env" label="Environment" extra="JSON object of env vars">
          <Input.TextArea rows={4} placeholder="{}" />
        </Form.Item>

        <Form.Item
          name="enabled"
          label="Enabled"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
