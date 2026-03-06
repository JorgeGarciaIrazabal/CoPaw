import { useState, useEffect } from "react";
import { Select, Button, message, Space, Tooltip } from "antd";
import { CheckOutlined, SettingOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import api from "../../../api";
import type {
  ProviderInfo,
  ActiveModelsInfo,
  ModelSlotRequest,
} from "../../../api/types";
import styles from "./index.module.less";

export default function ModelSelector() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [activeModels, setActiveModels] = useState<ActiveModelsInfo | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<
    string | undefined
  >(undefined);
  const [selectedModel, setSelectedModel] = useState<string | undefined>(
    undefined,
  );
  const [dirty, setDirty] = useState(false);

  const currentSlot = activeModels?.active_llm;

  // Fetch providers and active models on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [provData, activeData] = await Promise.all([
        api.listProviders(),
        api.getActiveModels(),
      ]);
      if (Array.isArray(provData)) {
        setProviders(provData);
      }
      if (activeData?.active_llm) {
        setActiveModels(activeData);
        setSelectedProviderId(activeData.active_llm.provider_id);
        setSelectedModel(activeData.active_llm.model);
      }
    } catch (err) {
      console.error("Failed to load providers:", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter providers that have models and are properly configured
  const eligibleProviders = providers.filter((p: ProviderInfo) => {
    const hasModels = (p.models?.length ?? 0) > 0;
    if (!hasModels) return false;
    if (p.id === "ollama") return !!p.current_base_url;
    if (p.is_local) return true;
    if (p.is_custom) return !!p.current_base_url;
    return !!p.current_api_key;
  });

  const chosenProvider = providers.find((p) => p.id === selectedProviderId);
  const modelOptions = chosenProvider?.models ?? [];
  const hasModels = modelOptions.length > 0;

  const handleProviderChange = (providerId: string) => {
    setSelectedProviderId(providerId);
    setSelectedModel(undefined);
    setDirty(true);
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    setDirty(true);
  };

  const handleSave = async () => {
    if (!selectedProviderId || !selectedModel) return;

    const body: ModelSlotRequest = {
      provider_id: selectedProviderId,
      model: selectedModel,
    };

    setSaving(true);
    try {
      await api.setActiveLlm(body);
      message.success(t("chat.modelUpdated"));
      setDirty(false);
      // Refresh active models
      const activeData = await api.getActiveModels();
      if (activeData) setActiveModels(activeData);
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : t("chat.modelUpdateFailed");
      message.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const isActive =
    currentSlot &&
    currentSlot.provider_id === selectedProviderId &&
    currentSlot.model === selectedModel;

  const canSave = dirty && !!selectedProviderId && !!selectedModel && !isActive;

  return (
    <div className={styles.modelSelector}>
      <Space size="small" align="center">
        <span className={styles.label}>{t("chat.model")}:</span>

        <Select
          size="small"
          loading={loading}
          disabled={loading}
          placeholder={t("chat.selectProvider")}
          value={selectedProviderId}
          onChange={handleProviderChange}
          options={eligibleProviders.map((p) => ({
            value: p.id,
            label: p.name,
          }))}
          className={styles.providerSelect}
          popupMatchSelectWidth={false}
        />

        <Select
          size="small"
          loading={loading}
          disabled={loading || !hasModels}
          placeholder={hasModels ? t("chat.selectModel") : t("chat.noModels")}
          showSearch
          optionFilterProp="label"
          value={selectedModel}
          onChange={handleModelChange}
          options={modelOptions.map((m) => ({
            value: m.id,
            label: m.name,
          }))}
          className={styles.modelSelect}
          popupMatchSelectWidth={false}
        />

        {canSave && (
          <Tooltip title={t("chat.saveModel")}>
            <Button
              type="primary"
              size="small"
              loading={saving}
              onClick={handleSave}
              icon={<CheckOutlined />}
            />
          </Tooltip>
        )}

        {isActive && (
          <Tooltip title={t("chat.modelActive")}>
            <CheckOutlined className={styles.activeIcon} />
          </Tooltip>
        )}

        <Tooltip title={t("chat.configureModels")}>
          <Button
            type="text"
            size="small"
            icon={<SettingOutlined />}
            onClick={() => navigate("/models")}
          />
        </Tooltip>
      </Space>
    </div>
  );
}
