import { useCallback, useEffect, useState } from "react";
import { message } from "@agentscope-ai/design";
import api from "../../../api";
import type { MCPClientInfo } from "../../../api/types";

export function useMCP() {
  const [clients, setClients] = useState<MCPClientInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listMCPClients();
      setClients(data);
    } catch (error) {
      console.error("Failed to load MCP clients:", error);
      message.error("Failed to load MCP clients");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const createClient = useCallback(
    async (
      key: string,
      clientData: {
        name: string;
        description?: string;
        command: string;
        enabled?: boolean;
        transport?: "stdio" | "streamable_http" | "sse";
        url?: string;
        headers?: Record<string, string>;
        args?: string[];
        env?: Record<string, string>;
        cwd?: string;
      },
    ) => {
      try {
        await api.createMCPClient({
          client_key: key,
          client: clientData,
        });
        message.success("MCP client created successfully");
        await loadClients();
        return true;
      } catch (error: any) {
        const errorMsg = error?.message || "Failed to create MCP client";
        message.error(errorMsg);
        return false;
      }
    },
    [loadClients],
  );

  const updateClient = useCallback(
    async (
      key: string,
      updates: {
        name?: string;
        description?: string;
        command?: string;
        enabled?: boolean;
        transport?: "stdio" | "streamable_http" | "sse";
        url?: string;
        headers?: Record<string, string>;
        args?: string[];
        env?: Record<string, string>;
        cwd?: string;
      },
    ) => {
      try {
        await api.updateMCPClient(key, updates);
        message.success("MCP client updated successfully");
        await loadClients();
        return true;
      } catch (error: any) {
        const errorMsg = error?.message || "Failed to update MCP client";
        message.error(errorMsg);
        return false;
      }
    },
    [loadClients],
  );

  const toggleEnabled = useCallback(
    async (client: MCPClientInfo) => {
      try {
        await api.toggleMCPClient(client.key);
        message.success(
          client.enabled ? "MCP client disabled successfully" : "MCP client enabled successfully",
        );
        await loadClients();
      } catch (error) {
        message.error("Failed to toggle MCP client status");
      }
    },
    [loadClients],
  );

  const deleteClient = useCallback(
    async (client: MCPClientInfo) => {
      try {
        await api.deleteMCPClient(client.key);
        message.success("MCP client deleted successfully");
        await loadClients();
      } catch (error) {
        message.error("Failed to delete MCP client");
      }
    },
    [loadClients],
  );

  return {
    clients,
    loading,
    createClient,
    updateClient,
    toggleEnabled,
    deleteClient,
  };
}
