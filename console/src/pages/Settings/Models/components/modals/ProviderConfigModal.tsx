import { useState, useEffect, useMemo } from "react";
import {
  Form,
  Input,
  Modal,
  message,
  Button,
  Select,
} from "@agentscope-ai/design";
import { ApiOutlined } from "@ant-design/icons";
import type { ProviderConfigRequest } from "../../../../../api/types";
import api from "../../../../../api";
import styles from "../../index.module.less";

interface ProviderConfigModalProps {
  provider: {
    id: string;
    name: string;
    current_api_key?: string;
    api_key_prefix?: string;
    current_base_url?: string;
    is_custom: boolean;
    needs_base_url: boolean;
    chat_model: string;
  };
  activeModels: any;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function ProviderConfigModal({
  provider,
  activeModels,
  open,
  onClose,
  onSaved,
}: ProviderConfigModalProps) {
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [formDirty, setFormDirty] = useState(false);
  const [form] = Form.useForm<ProviderConfigRequest>();
  const selectedChatModel = Form.useWatch("chat_model", form);
  const canEditBaseUrl = provider.needs_base_url || provider.id === "ollama";

  const effectiveChatModel = useMemo(() => {
    if (!provider.is_custom) {
      return provider.chat_model;
    }
    return selectedChatModel || provider.chat_model || "OpenAIChatModel";
  }, [provider.chat_model, provider.is_custom, selectedChatModel]);

  const apiKeyExtra = useMemo(() => {
    if (provider.current_api_key) {
      return `Current: ${provider.current_api_key}`;
    }
    if (provider.api_key_prefix) {
      return `Starts with "${provider.api_key_prefix}"`;
    }
    return "Optional for self-hosted services";
  }, [provider.current_api_key, provider.api_key_prefix]);

  const apiKeyPlaceholder = useMemo(() => {
    if (provider.current_api_key) {
      return "Leave blank to keep current key";
    }
    if (provider.api_key_prefix) {
      return `Enter API key (${provider.api_key_prefix}...)`;
    }
    return "Enter API key (optional)";
  }, [provider.current_api_key, provider.api_key_prefix]);

  const baseUrlExtra = useMemo(() => {
    if (!canEditBaseUrl) {
      return undefined;
    }
    if (provider.id === "azure-openai") {
      return "Azure OpenAI endpoint, e.g. https://<resource>.openai.azure.com/openai/v1";
    }
    if (provider.id === "anthropic") {
      return "Anthropic endpoint, e.g. https://api.anthropic.com (append /v1 if your deployment requires it)";
    }
    if (provider.id === "openai") {
      return "OpenAI endpoint, e.g. https://api.openai.com/v1";
    }
    if (provider.id === "ollama") {
      return "Ollama OpenAI-compatible endpoint, e.g. http://localhost:11434/v1";
    }
    if (provider.is_custom) {
      return effectiveChatModel === "AnthropicChatModel"
        ? "Anthropic endpoint, e.g. https://api.anthropic.com (append /v1 if your deployment requires it)"
        : "OpenAI-compatible endpoint, e.g. https://api.example.com (append /v1 only if your provider requires it)";
    }
    return "API endpoint, e.g. https://api.example.com";
  }, [canEditBaseUrl, provider.id, provider.is_custom, effectiveChatModel]);

  const baseUrlPlaceholder = useMemo(() => {
    if (!canEditBaseUrl) {
      return "";
    }
    if (provider.id === "azure-openai") {
      return "https://<resource>.openai.azure.com/openai/v1";
    }
    if (provider.id === "anthropic") {
      return "https://api.anthropic.com/v1";
    }
    if (provider.id === "openai") {
      return "https://api.openai.com/v1";
    }
    if (provider.id === "ollama") {
      return "http://localhost:11434/v1";
    }
    if (provider.is_custom && effectiveChatModel === "AnthropicChatModel") {
      return "https://api.anthropic.com/v1";
    }
    return "https://api.example.com";
  }, [canEditBaseUrl, provider.id, provider.is_custom, effectiveChatModel]);

  // Sync form when modal opens or provider data changes
  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        api_key: undefined,
        base_url: provider.current_base_url || undefined,
        chat_model: provider.chat_model || "OpenAIChatModel",
      });
      setFormDirty(false);
    }
  }, [provider, form, open]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      // Validate connection before saving
      // For local providers, we might skip this or just check if models exist (which the backend does)
      const result = await api.testProviderConnection(provider.id, {
        api_key: values.api_key,
        base_url: values.base_url,
        chat_model: values.chat_model,
      });

      if (!result.success) {
        message.error(result.message || "Connection test failed");
        return;
      }

      await api.configureProvider(provider.id, values);

      // Auto-discover models from /models endpoint so users don't need
      // to enter model IDs manually.
      // try {
      //   const discovered = await api.discoverModels(provider.id, {
      //     api_key: values.api_key,
      //     base_url: values.base_url,
      //     chat_model: values.chat_model,
      //   });
      //   if (discovered.success) {
      //     if (discovered.added_count > 0) {
      //       message.success(
      //         t("models.autoDiscoveredAndAdded", {
      //           count: discovered.models.length,
      //           added: discovered.added_count,
      //         }),
      //       );
      //     } else if (discovered.models.length > 0) {
      //       message.info(
      //         t("models.autoDiscoveredNoNew", {
      //           count: discovered.models.length,
      //         }),
      //       );
      //     }
      //   } else {
      //     message.warning(discovered.message || t("models.autoDiscoverFailed"));
      //   }
      // } catch {
      //   message.warning(t("models.autoDiscoverFailed"));
      // }

      await onSaved();
      setFormDirty(false);
      onClose();
      message.success(`${provider.name} configuration saved`);
    } catch (error) {
      if (error && typeof error === "object" && "errorFields" in error) return;
      const errMsg =
        error instanceof Error ? error.message : "Failed to save configuration";
      message.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const values = await form.validateFields();
      const result = await api.testProviderConnection(provider.id, {
        api_key: values.api_key,
        base_url: values.base_url,
        chat_model: values.chat_model,
      });
      if (result.success) {
        message.success(result.message || "Connection test successful");
      } else {
        message.warning(result.message || "Connection test failed");
      }
    } catch (error) {
      if (error && typeof error === "object" && "errorFields" in error) return;
      const errMsg =
        error instanceof Error
          ? error.message
          : "An error occurred while testing connection";
      message.error(errMsg);
    } finally {
      setTesting(false);
    }
  };

  const isActiveLlmProvider =
    activeModels?.active_llm?.provider_id === provider.id;

  const handleRevoke = () => {
    const confirmContent = isActiveLlmProvider
      ? `Are you sure you want to remove the API key for ${provider.name}? The current LLM model configuration will also be cleared.`
      : `Are you sure you want to remove the API key for ${provider.name}?`;

    Modal.confirm({
      title: "Revoke Authorization",
      content: confirmContent,
      okText: "Revoke Authorization",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await api.configureProvider(provider.id, { api_key: "" });
          await onSaved();
          onClose();
          if (isActiveLlmProvider) {
            message.success(
              `${provider.name} authorization revoked, LLM model cleared`,
            );
          } else {
            message.success(
              `${provider.name} authorization revoked`,
            );
          }
        } catch (error) {
          const errMsg =
            error instanceof Error ? error.message : "Failed to revoke authorization";
          message.error(errMsg);
        }
      },
    });
  };

  return (
    <Modal
      title={`Configure ${provider.name}`}
      open={open}
      onCancel={onClose}
      footer={
        <div className={styles.modalFooter}>
          <div className={styles.modalFooterLeft}>
            {provider.current_api_key && provider.id !== "ollama" && (
              <Button danger size="small" onClick={handleRevoke}>
                Revoke Authorization
              </Button>
            )}
            <Button
              size="small"
              icon={<ApiOutlined />}
              onClick={handleTest}
              loading={testing}
            >
              Test Connection
            </Button>
          </div>
          <div className={styles.modalFooterRight}>
            <Button onClick={onClose}>Cancel</Button>
            <Button
              type="primary"
              loading={saving}
              disabled={!formDirty}
              onClick={handleSubmit}
            >
              Save
            </Button>
          </div>
        </div>
      }
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          base_url: provider.current_base_url || undefined,
          chat_model: provider.chat_model || "OpenAIChatModel",
        }}
        onValuesChange={() => setFormDirty(true)}
      >
        {provider.is_custom && (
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
        )}

        {/* Base URL */}
        <Form.Item
          name="base_url"
          label="Base URL"
          rules={
            canEditBaseUrl
              ? [
                  ...(provider.needs_base_url
                    ? [
                        {
                          required: true,
                          message: "Please enter the API base URL",
                        },
                      ]
                    : []),
                  { type: "url", message: "Please enter a valid URL" },
                ]
              : []
          }
          extra={baseUrlExtra}
        >
          <Input placeholder={baseUrlPlaceholder} disabled={!canEditBaseUrl} />
        </Form.Item>

        {/* API Key */}
        <Form.Item
          name="api_key"
          label="API Key"
          rules={[
            {
              validator: (_, value) => {
                if (
                  value &&
                  provider.api_key_prefix &&
                  !value.startsWith(provider.api_key_prefix)
                ) {
                  return Promise.reject(
                    new Error(
                      `API Key should start with "${provider.api_key_prefix}"`,
                    ),
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
          extra={apiKeyExtra}
        >
          <Input.Password placeholder={apiKeyPlaceholder} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
