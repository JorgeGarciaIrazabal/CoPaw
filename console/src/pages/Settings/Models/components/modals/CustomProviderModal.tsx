import { useState, useEffect } from "react";
import { Form, Input, Modal, Select, message } from "@agentscope-ai/design";
import api from "../../../../../api";

interface CustomProviderModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function CustomProviderModal({
  open,
  onClose,
  onSaved,
}: CustomProviderModalProps) {
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      await api.createCustomProvider({
        id: values.id.trim(),
        name: values.name.trim(),
        default_base_url: values.default_base_url?.trim() || "",
        api_key_prefix: values.api_key_prefix?.trim() || "",
        chat_model: values.chat_model || "OpenAIChatModel",
      });
      message.success(
        `Provider "${values.name.trim()}" created`,
      );
      onSaved();
      onClose();
    } catch (error) {
      if (error && typeof error === "object" && "errorFields" in error) return;
      const errMsg =
        error instanceof Error
          ? error.message
          : "Failed to create provider";
      message.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Add Custom Provider"
      open={open}
      onCancel={onClose}
      onOk={handleSubmit}
      confirmLoading={saving}
      okText="Create"
      cancelText="Cancel"
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        style={{ marginTop: 16 }}
        initialValues={{ chat_model: "OpenAIChatModel" }}
      >
        <Form.Item
          name="id"
          label="Provider ID"
          extra="Lowercase letters, digits, hyphens, underscores. Cannot be changed later."
          rules={[
            { required: true, message: "Provider ID" },
            {
              pattern: /^[a-z][a-z0-9_-]{0,63}$/,
              message: "Lowercase letters, digits, hyphens, underscores. Cannot be changed later.",
            },
          ]}
        >
          <Input placeholder="e.g. openai, google, anthropic" />
        </Form.Item>

        <Form.Item
          name="name"
          label="Display Name"
          rules={[{ required: true, message: "Display Name" }]}
        >
          <Input placeholder="e.g. OpenAI, Google Gemini" />
        </Form.Item>

        <Form.Item
          name="default_base_url"
          label="Default Base URL"
        >
          <Input placeholder="e.g. https://api.example.com" />
        </Form.Item>

        <Form.Item name="api_key_prefix" label="API Key Prefix (optional)">
          <Input placeholder="e.g. sk-" />
        </Form.Item>

        <Form.Item
          name="chat_model"
          label="Protocol"
          rules={[
            {
              required: true,
              message: "Please select a protocol",
            },
          ]}
          extra="Choose the provider API protocol for this configuration."
        >
          <Select
            options={[
              {
                value: "OpenAIChatModel",
                label: "OpenAI-compatible (Chat Completions)",
              },
              {
                value: "AnthropicChatModel",
                label: "Anthropic (Messages API)",
              },
            ]}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
