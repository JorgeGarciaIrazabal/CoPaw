import {
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Button,
  Checkbox,
} from "@agentscope-ai/design";
import { TimePicker } from "antd";
import type { FormInstance } from "antd";
import type { CronJobSpecOutput } from "../../../../api/types";
import { TIMEZONE_OPTIONS, DEFAULT_FORM_VALUES } from "./constants";

type CronJob = CronJobSpecOutput;

interface JobDrawerProps {
  open: boolean;
  editingJob: CronJob | null;
  form: FormInstance<CronJob>;
  onClose: () => void;
  onSubmit: (values: CronJob) => void;
}

export function JobDrawer({
  open,
  editingJob,
  form,
  onClose,
  onSubmit,
}: JobDrawerProps) {
  return (
    <Drawer
      width={600}
      placement="right"
      title={editingJob ? "Edit Job" : "Create Job"}
      open={open}
      onClose={onClose}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        initialValues={DEFAULT_FORM_VALUES}
      >
        <Form.Item
          name="id"
          label="Job ID"
          rules={[{ required: true, message: "Please input job ID" }]}
          tooltip="Unique identifier for this job. Use lowercase letters, numbers, hyphens, and underscores."
        >
          <Input placeholder="e.g., daily-report-job" />
        </Form.Item>

        <Form.Item
          name="name"
          label="Job Name"
          rules={[{ required: true, message: "Please input job name" }]}
          tooltip="A friendly name to help you identify this job."
        >
          <Input placeholder="e.g., Daily Morning Report" />
        </Form.Item>

        <Form.Item
          name="enabled"
          label="Status"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.Item name={["schedule", "type"]} label="ScheduleType" hidden>
          <Input disabled value="cron" />
        </Form.Item>

        <Form.Item
          label="Schedule (Cron)"
          required
          tooltip="Define when the task should run"
        >
          <Form.Item name="cronType" noStyle>
            <Select>
              <Select.Option value="hourly">
                Hourly
              </Select.Option>
              <Select.Option value="daily">
                Daily
              </Select.Option>
              <Select.Option value="weekly">
                Weekly
              </Select.Option>
              <Select.Option value="custom">
                Custom
              </Select.Option>
            </Select>
          </Form.Item>
        </Form.Item>

        <Form.Item
          noStyle
          shouldUpdate={(prev, cur) => prev.cronType !== cur.cronType}
        >
          {({ getFieldValue }) => {
            const cronType = getFieldValue("cronType");

            if (cronType === "daily" || cronType === "weekly") {
              return (
                <Form.Item
                  name="cronTime"
                  label="Time"
                  rules={[{ required: true }]}
                >
                  <TimePicker
                    format="HH:mm"
                    minuteStep={15}
                    needConfirm={false}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              );
            }
            return null;
          }}
        </Form.Item>

        <Form.Item
          noStyle
          shouldUpdate={(prev, cur) => prev.cronType !== cur.cronType}
        >
          {({ getFieldValue }) => {
            const cronType = getFieldValue("cronType");

            if (cronType === "weekly") {
              return (
                <Form.Item
                  name="cronDaysOfWeek"
                  label="Days of Week"
                  rules={[{ required: true, message: "Please select at least one day" }]}
                >
                  <Checkbox.Group
                    options={[
                      { label: "Monday", value: 1 },
                      { label: "Tuesday", value: 2 },
                      { label: "Wednesday", value: 3 },
                      { label: "Thursday", value: 4 },
                      { label: "Friday", value: 5 },
                      { label: "Saturday", value: 6 },
                      { label: "Sunday", value: 0 },
                    ]}
                  />
                </Form.Item>
              );
            }
            return null;
          }}
        </Form.Item>

        <Form.Item
          noStyle
          shouldUpdate={(prev, cur) => prev.cronType !== cur.cronType}
        >
          {({ getFieldValue }) => {
            const cronType = getFieldValue("cronType");

            if (cronType === "custom") {
              return (
                <Form.Item
                  name="cronCustom"
                  label="Cron Expression"
                  rules={[
                    { required: true, message: "Please input cron expression" },
                  ]}
                  extra={
                    <div style={{ fontSize: 12, color: "#8c8c8c" }}>
                      <div style={{ marginBottom: 4 }}>
                        Common examples: '0 9 * * *' = 9 AM daily | '*/30 * * * *' = every 30 min | '0 */2 * * *' = every 2 hours | '0 0 * * 0' = Sunday midnight
                      </div>
                      <div>
                        New to Cron expressions?{" "}
                        <a
                          href="https://crontab.guru/"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#1890ff" }}
                        >
                          Use online generator →
                        </a>
                      </div>
                    </div>
                  }
                >
                  <Input placeholder="0 9 * * *" />
                </Form.Item>
              );
            }
            return null;
          }}
        </Form.Item>

        <Form.Item name={["schedule", "cron"]} hidden>
          <Input />
        </Form.Item>

        <Form.Item
          name={["schedule", "timezone"]}
          label="Timezone"
          tooltip="Timezone for the cron schedule. Default: UTC"
        >
          <Select
            showSearch
            placeholder="Select timezone"
            filterOption={(input, option) =>
              (option?.label?.toString() || "")
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            options={TIMEZONE_OPTIONS}
          />
        </Form.Item>

        <Form.Item
          name="task_type"
          label="Task Type"
          rules={[
            { required: true, message: "Please select task type" },
          ]}
          tooltip="Choose 'text' for simple message tasks, or 'agent' for complex agent workflows."
        >
          <Select>
            <Select.Option value="text">text</Select.Option>
            <Select.Option value="agent">agent</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="text"
          label="Description"
          tooltip="Optional description of what this task does. Helpful for documentation."
        >
          <Input.TextArea
            rows={3}
            placeholder="Brief description of what this job does..."
          />
        </Form.Item>

        <Form.Item
          name={["request", "input"]}
          label="Request Content"
          rules={[
            { required: true, message: "Please input request content" },
            {
              validator: (_, value) => {
                if (!value) return Promise.resolve();
                try {
                  JSON.parse(value);
                  return Promise.resolve();
                } catch {
                  return Promise.reject(
                    new Error("Invalid JSON format"),
                  );
                }
              },
            },
          ]}
          tooltip="Message content in JSON format. This is what the agent will receive and process."
          extra={
            <span style={{ fontSize: 12, color: "#8c8c8c" }}>
              Format: [{`"role":"user","content":[{"type":"text","text":"Your message here"}]`}]
            </span>
          }
        >
          <Input.TextArea
            rows={6}
            placeholder='[{"role":"user","content":[{"text":"Hello","type":"text"}]}]'
            style={{ fontFamily: "monospace", fontSize: 12 }}
          />
        </Form.Item>

        <Form.Item
          name={["request", "session_id"]}
          label="Request Session ID"
          tooltip="Session ID for the request context. Use 'default' if unsure."
        >
          <Input placeholder="default" />
        </Form.Item>

        <Form.Item
          name={["request", "user_id"]}
          label="Request User ID"
          tooltip="User ID that initiates the request. Use 'system' for automated tasks."
        >
          <Input placeholder="system" />
        </Form.Item>

        <Form.Item name={["dispatch", "type"]} label="DispatchType" hidden>
          <Input disabled value="channel" />
        </Form.Item>

        <Form.Item
          name={["dispatch", "channel"]}
          label="Target Channel"
          rules={[
            { required: true, message: "Please input target channel" },
          ]}
          tooltip="Target channel where the response will be sent (e.g., 'console', 'discord', 'imessage')."
        >
          <Input placeholder="console" />
        </Form.Item>

        <Form.Item
          name={["dispatch", "target", "user_id"]}
          label="Target User ID"
          rules={[{ required: true, message: "Please input target user ID" }]}
          tooltip="User ID who will receive the response in the target channel."
        >
          <Input placeholder="admin" />
        </Form.Item>

        <Form.Item
          name={["dispatch", "target", "session_id"]}
          label="Target Session ID"
          rules={[
            { required: true, message: "Please input target session ID" },
          ]}
          tooltip="Session ID where the response will be delivered in the target channel."
        >
          <Input placeholder="default" />
        </Form.Item>

        <Form.Item
          name={["dispatch", "mode"]}
          label="Delivery Mode"
          tooltip="Choose 'stream' for real-time responses or 'final' for complete responses only."
        >
          <Select>
            <Select.Option value="stream">stream</Select.Option>
            <Select.Option value="final">final</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          name={["runtime", "max_concurrency"]}
          label="Max Concurrency"
          tooltip="Maximum number of this job that can run simultaneously. Default: 1"
        >
          <InputNumber min={1} style={{ width: "100%" }} placeholder="1" />
        </Form.Item>

        <Form.Item
          name={["runtime", "timeout_seconds"]}
          label="Timeout (seconds)"
          tooltip="Maximum execution time in seconds. Job will be terminated if exceeded."
        >
          <InputNumber min={1} style={{ width: "100%" }} placeholder="300" />
        </Form.Item>

        <Form.Item
          name={["runtime", "misfire_grace_seconds"]}
          label="Misfire Grace (seconds)"
          tooltip="Grace period for missed executions. If a job misses its scheduled time by more than this, it won't run."
        >
          <InputNumber min={0} style={{ width: "100%" }} placeholder="60" />
        </Form.Item>

        <Form.Item>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              marginTop: 24,
              paddingTop: 16,
              borderTop: "1px solid #f0f0f0",
            }}
          >
            <Button onClick={onClose}>Cancel</Button>
            <Button type="primary" htmlType="submit">
              Save
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Drawer>
  );
}
