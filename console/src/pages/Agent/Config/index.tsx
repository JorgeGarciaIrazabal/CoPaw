import { useState, useEffect } from "react";
import {
  Form,
  InputNumber,
  Button,
  Card,
  message,
} from "@agentscope-ai/design";
import api from "../../../api";
import styles from "./index.module.less";
import type { AgentsRunningConfig } from "../../../api/types";

function AgentConfigPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      const config = await api.getAgentRunningConfig();
      form.setFieldsValue(config);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to load configuration";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      await api.updateAgentRunningConfig(values as AgentsRunningConfig);
      message.success("Configuration saved successfully");
    } catch (err) {
      if (err instanceof Error && "errorFields" in err) {
        return;
      }
      const errMsg =
        err instanceof Error ? err.message : "Failed to save configuration";
      message.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    fetchConfig();
  };

  return (
    <div className={styles.page}>
      {loading && (
        <div className={styles.centerState}>
          <span className={styles.stateText}>Loading...</span>
        </div>
      )}

      {error && !loading && (
        <div className={styles.centerState}>
          <span className={styles.stateTextError}>{error}</span>
          <Button size="small" onClick={fetchConfig} style={{ marginTop: 12 }}>
            Retry
          </Button>
        </div>
      )}

      <div style={{ display: loading || error ? "none" : "block" }}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Configuration</h1>
            <p className={styles.description}>Configure agent runtime parameters</p>
          </div>
        </div>

        <Card className={styles.formCard}>
          <Form form={form} layout="vertical" className={styles.form}>
            <Form.Item
              label="Max Iterations"
              name="max_iters"
              rules={[
                { required: true, message: "Max iterations is required" },
                {
                  type: "number",
                  min: 1,
                  message: "Max iterations must be at least 1",
                },
              ]}
              tooltip="Maximum number of reasoning-acting iterations for ReAct agent"
            >
              <InputNumber
                style={{ width: "100%" }}
                min={1}
                placeholder="Enter max iterations"
              />
            </Form.Item>

            <Form.Item
              label="Max Input Length"
              name="max_input_length"
              rules={[
                {
                  required: true,
                  message: "Max input length is required",
                },
                {
                  type: "number",
                  min: 1000,
                  message: "Max input length must be at least 1000",
                },
              ]}
              tooltip="Maximum input length (tokens) for the model context window"
            >
              <InputNumber
                style={{ width: "100%" }}
                min={1000}
                step={1024}
                placeholder="Enter max input length"
              />
            </Form.Item>

            <Form.Item className={styles.buttonGroup}>
              <Button
                onClick={handleReset}
                disabled={saving}
                style={{ marginRight: 8 }}
              >
                Reset
              </Button>
              <Button type="primary" onClick={handleSave} loading={saving}>
                Save
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
}

export default AgentConfigPage;
