import { useState, useEffect } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Tag,
  message,
} from "@agentscope-ai/design";
import {
  DeleteOutlined,
  PlusOutlined,
  ApiOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import type { ProviderInfo } from "../../../../../api/types";
import api from "../../../../../api";
import styles from "../../index.module.less";

interface RemoteModelManageModalProps {
  provider: ProviderInfo;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function RemoteModelManageModal({
  provider,
  open,
  onClose,
  onSaved,
}: RemoteModelManageModalProps) {
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [testingModelId, setTestingModelId] = useState<string | null>(null);
  const [form] = Form.useForm();
  // const canDiscover =
  //   provider.id === "ollama" || provider.needs_base_url
  //     ? !!provider.current_base_url
  //     : !!provider.current_api_key;
  const canDiscover = false;

  // For custom providers ALL models are deletable.
  // For built-in providers only extra_models are deletable.
  const extraModelIds = new Set(
    provider.is_custom
      ? provider.models.map((m) => m.id)
      : (provider.extra_models || []).map((m) => m.id),
  );

  const doAddModel = async (id: string, name: string) => {
    await api.addModel(provider.id, { id, name });
    message.success(`Model "${name}" added`);
    form.resetFields();
    setAdding(false);
    onSaved();
  };

  const handleAddModel = async () => {
    try {
      const values = await form.validateFields();
      const id = values.id.trim();
      const name = values.name?.trim() || id;

      // Step 1: Test the model connection first
      setSaving(true);
      const testResult = await api.testModelConnection(provider.id, {
        model_id: id,
      });

      if (!testResult.success) {
        // Test failed – ask user whether to proceed anyway
        setSaving(false);
        Modal.confirm({
          title: "Connection test failed",
          content: `Model connection test failed: ${testResult.message || "Model validation failed, please check if the model ID is correct"}. Do you still want to add this model?`,
          okText: "Add Model",
          cancelText: "Cancel",
          onOk: async () => {
            setSaving(true);
            try {
              await doAddModel(id, name);
            } catch (error) {
              const errMsg =
                error instanceof Error
                  ? error.message
                  : "Failed to add model";
              message.error(errMsg);
            } finally {
              setSaving(false);
            }
          },
        });
        return;
      }

      // Step 2: If test passed, add the model
      await doAddModel(id, name);
    } catch (error) {
      if (error && typeof error === "object" && "errorFields" in error) return;
      const errMsg =
        error instanceof Error ? error.message : "Failed to add model";
      message.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleTestModel = async (modelId: string) => {
    setTestingModelId(modelId);
    try {
      const result = await api.testModelConnection(provider.id, {
        model_id: modelId,
      });
      if (result.success) {
        message.success(result.message || "Connection test successful");
      } else {
        message.warning(result.message || "Connection test failed");
      }
    } catch (error) {
      const errMsg =
        error instanceof Error
          ? error.message
          : "An error occurred while testing connection";
      message.error(errMsg);
    } finally {
      setTestingModelId(null);
    }
  };

  const handleRemoveModel = (modelId: string, modelName: string) => {
    Modal.confirm({
      title: "Remove",
      content: `Remove model "${modelName}" from ${provider.name}?`,
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await api.removeModel(provider.id, modelId);
          message.success(`Model "${modelName}" removed`);
          onSaved();
        } catch (error) {
          const errMsg =
        error instanceof Error
          ? error.message
          : "Failed to remove model";
          message.error(errMsg);
        }
      },
    });
  };

  const handleClose = () => {
    setAdding(false);
    form.resetFields();
    onClose();
  };

  const handleDiscoverModels = async () => {
    setDiscovering(true);
    try {
      const result = await api.discoverModels(provider.id);
      if (!result.success) {
        message.warning(result.message || "Failed to discover models");
        return;
      }

      if (result.added_count > 0) {
        message.success(
          `Auto-discovered ${result.models.length} models and added ${result.added_count} new model(s)`,
        );
      } else if (result.models.length > 0) {
        message.info(
          `Auto-discovered ${result.models.length} models; model list is already up to date`,
        );
      } else {
        message.info(result.message || "No models");
      }
      onSaved();
    } catch (error) {
      const errMsg =
        error instanceof Error
          ? error.message
          : "Failed to discover models";
      message.error(errMsg);
    } finally {
      setDiscovering(false);
    }
  };

  useEffect(() => {
    if (!open || !canDiscover || provider.models.length > 0 || discovering) {
      return;
    }
    void handleDiscoverModels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, canDiscover, provider.id, provider.models.length]);

  return (
    <Modal
      title={`${provider.name} — Model Management`}
      open={open}
      onCancel={handleClose}
      footer={
        <div className={styles.modalFooter}>
          <div className={styles.modalFooterRight}>
            <Button onClick={handleClose}>Cancel</Button>
          </div>
        </div>
      }
      width={560}
      destroyOnHidden
    >
      {/* Model list */}
      <div className={styles.modelList}>
        {provider.models.length === 0 ? (
          <div className={styles.modelListEmpty}>No models</div>
        ) : (
          provider.models.map((m) => {
            const isDeletable = extraModelIds.has(m.id);
            return (
              <div key={m.id} className={styles.modelListItem}>
                <div className={styles.modelListItemInfo}>
                  <span className={styles.modelListItemName}>{m.name}</span>
                  <span className={styles.modelListItemId}>{m.id}</span>
                </div>
                <div className={styles.modelListItemActions}>
                  {isDeletable ? (
                    <>
                      <Tag
                        color="blue"
                        style={{ fontSize: 11, marginRight: 4 }}
                      >
                        User-added
                      </Tag>
                      <Button
                        type="text"
                        size="small"
                        icon={<ApiOutlined />}
                        onClick={() => handleTestModel(m.id)}
                        loading={testingModelId === m.id}
                        style={{ marginRight: 4 }}
                      >
                        Test Connection
                      </Button>
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveModel(m.id, m.name)}
                      />
                    </>
                  ) : (
                    <>
                      <Tag
                        color="green"
                        style={{ fontSize: 11, marginRight: 4 }}
                      >
                        Built-in
                      </Tag>
                      <Button
                        type="text"
                        size="small"
                        icon={<ApiOutlined />}
                        onClick={() => handleTestModel(m.id)}
                        loading={testingModelId === m.id}
                      >
                        Test Connection
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add model section */}
      {adding ? (
        <div className={styles.modelAddForm}>
          <Form form={form} layout="vertical" style={{ marginBottom: 0 }}>
            <Form.Item
              name="id"
              label="Model ID"
              rules={[{ required: true, message: "Model ID" }]}
              style={{ marginBottom: 12 }}
            >
              <Input placeholder="e.g. gpt-4o, gemini-2.0-flash" />
            </Form.Item>
            <Form.Item
              name="name"
              label="Model Name"
              style={{ marginBottom: 12 }}
            >
              <Input placeholder="e.g. GPT-4o, Gemini 2.0 Flash" />
            </Form.Item>
            <div
              style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}
            >
              <Button
                size="small"
                onClick={() => {
                  setAdding(false);
                  form.resetFields();
                }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                size="small"
                loading={saving}
                onClick={handleAddModel}
              >
                Add Model
              </Button>
            </div>
          </Form>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <Button
            icon={<SyncOutlined />}
            onClick={handleDiscoverModels}
            loading={discovering}
            disabled={!canDiscover}
            style={{ flex: 1 }}
          >
            Discover Models
          </Button>
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={() => setAdding(true)}
            style={{ flex: 1 }}
          >
            Add Model
          </Button>
        </div>
      )}
    </Modal>
  );
}
