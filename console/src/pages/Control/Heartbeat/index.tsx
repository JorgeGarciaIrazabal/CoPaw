import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Form,
  InputNumber,
  message,
  Select,
  Switch,
} from "@agentscope-ai/design";
import { TimePicker } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import api from "../../../api";
import type { HeartbeatConfig } from "../../../api/types/heartbeat";
import { parseEvery, serializeEvery, type EveryUnit } from "./parseEvery";
import styles from "./index.module.less";

dayjs.extend(customParseFormat);

const TIME_FORMAT = "HH:mm";

/** TimePicker that uses "HH:mm" string as value for Form. */
function TimePickerHHmm({
  value,
  onChange,
}: {
  value?: string | null;
  onChange?: (s: string) => void;
}) {
  const strVal =
    typeof value === "string" ? value : Array.isArray(value) ? value[0] : null;
  return (
    <TimePicker
      format={TIME_FORMAT}
      value={strVal ? dayjs(strVal, TIME_FORMAT) : null}
      onChange={(_, str) => {
        const s = typeof str === "string" ? str : str?.[0];
        if (s) onChange?.(s);
      }}
      minuteStep={15}
      needConfirm={false}
      style={{ width: "100%" }}
    />
  );
}

/** Form values: API shape plus flattened fields for interval and time. */
type HeartbeatFormValues = Omit<HeartbeatConfig, "every"> & {
  every?: string;
  everyNumber?: number;
  everyUnit?: EveryUnit;
  useActiveHours?: boolean;
  activeHoursStart?: string;
  activeHoursEnd?: string;
};

const TARGET_OPTIONS = [
  { value: "main", label: "Silent mode (default, no channel output)" },
  { value: "last", label: "Send to last chat channel" },
];

const EVERY_UNIT_OPTIONS: { value: EveryUnit; label: string }[] = [
  { value: "m", label: "Minutes" },
  { value: "h", label: "Hours" },
];

function HeartbeatPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<HeartbeatFormValues>();

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const data = await api.getHeartbeatConfig();
      const everyParts = parseEvery(data.every ?? "6h");
      form.setFieldsValue({
        enabled: data.enabled ?? false,
        everyNumber: everyParts.number,
        everyUnit: everyParts.unit,
        target: data.target ?? "main",
        useActiveHours: !!data.activeHours,
        activeHoursStart: data.activeHours?.start ?? "08:00",
        activeHoursEnd: data.activeHours?.end ?? "22:00",
      });
    } catch (e) {
      console.error("Failed to load heartbeat config:", e);
      message.error("Failed to load heartbeat config");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const onFinish = async (values: HeartbeatFormValues) => {
    const every =
      values.everyNumber != null && values.everyUnit
        ? serializeEvery({
            number: values.everyNumber,
            unit: values.everyUnit,
          })
        : "6h";
    const body: HeartbeatConfig = {
      enabled: values.enabled ?? false,
      every,
      target: values.target ?? "main",
      activeHours:
        values.useActiveHours &&
        values.activeHoursStart &&
        values.activeHoursEnd
          ? {
              start: values.activeHoursStart,
              end: values.activeHoursEnd,
            }
          : undefined,
    };
    setSaving(true);
    try {
      await api.updateHeartbeatConfig(body);
      message.success("Saved successfully; heartbeat hot-reloaded");
    } catch (e) {
      console.error("Failed to save heartbeat config:", e);
      message.error("Failed to save heartbeat config");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.heartbeatPage}>
        <h1 className={styles.title}>Heartbeat</h1>
        <p className={styles.description}>Run HEARTBEAT.md at a fixed interval for self-checks. By default runs silently without affecting current conversations, or optionally send replies to the last chat channel.</p>
        <span className={styles.description}>Loading...</span>
      </div>
    );
  }

  return (
    <div className={styles.heartbeatPage}>
      <h1 className={styles.title}>Heartbeat</h1>
      <p className={styles.description}>Run HEARTBEAT.md at a fixed interval for self-checks. By default runs silently without affecting current conversations, or optionally send replies to the last chat channel.</p>

      <Card className={styles.card}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            enabled: false,
            everyNumber: 6,
            everyUnit: "h",
            target: "main",
            useActiveHours: false,
            activeHoursStart: "08:00",
            activeHoursEnd: "22:00",
          }}
        >
          <Form.Item
            name="enabled"
            label="Enable heartbeat"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            label="Interval"
            required
            className={styles.everyField}
          >
            <div className={styles.everyRow}>
              <Form.Item
                name="everyNumber"
                rules={[
                  { required: true, message: "Required" },
                  {
                    type: "number",
                    min: 1,
                    message: "Must be at least 1",
                  },
                ]}
                noStyle
              >
                <InputNumber min={1} className={styles.everyNumber} />
              </Form.Item>
              <Form.Item name="everyUnit" noStyle>
                <Select
                  options={EVERY_UNIT_OPTIONS.map((opt) => ({
                    value: opt.value,
                    label: opt.label,
                  }))}
                  className={styles.everyUnit}
                />
              </Form.Item>
            </div>
          </Form.Item>

          <Form.Item
            name="target"
            label="Reply target"
            rules={[{ required: true }]}
          >
            <Select
              options={TARGET_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="useActiveHours"
            label="Active hours (optional)"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prev, cur) =>
              prev.useActiveHours !== cur.useActiveHours
            }
          >
            {({ getFieldValue }) =>
              getFieldValue("useActiveHours") ? (
                <div className={styles.activeHoursRow}>
                  <Form.Item
                    name="activeHoursStart"
                    label="Start time"
                  >
                    <TimePickerHHmm />
                  </Form.Item>
                  <Form.Item
                    name="activeHoursEnd"
                    label="End time"
                  >
                    <TimePickerHHmm />
                  </Form.Item>
                </div>
              ) : null
            }
          </Form.Item>

          <Form.Item className={styles.formActions}>
            <Button type="primary" htmlType="submit" loading={saving}>
              Save
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

export default HeartbeatPage;
