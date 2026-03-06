import { Input, Select } from "@agentscope-ai/design";
import styles from "../index.module.less";

interface FilterBarProps {
  filterUserId: string;
  filterChannel: string;
  uniqueChannels: string[];
  onUserIdChange: (value: string) => void;
  onChannelChange: (value: string) => void;
}

export function FilterBar({
  filterUserId,
  filterChannel,
  uniqueChannels,
  onUserIdChange,
  onChannelChange,
}: FilterBarProps) {
  return (
    <div className={styles.filterBar}>
      <Input
        placeholder="Filter by User ID"
        value={filterUserId}
        onChange={(e) => onUserIdChange(e.target.value)}
        allowClear
        className="sessions-filter-input"
        style={{ width: 200 }}
      />
      <Select
        placeholder="Filter by Channel"
        value={filterChannel || undefined}
        onChange={(value) => onChannelChange(value || "")}
        allowClear
        className="sessions-filter-select"
        style={{ width: 180 }}
      >
        {uniqueChannels.map((channel) => (
          <Select.Option key={channel} value={channel}>
            {channel}
          </Select.Option>
        ))}
      </Select>
    </div>
  );
}
