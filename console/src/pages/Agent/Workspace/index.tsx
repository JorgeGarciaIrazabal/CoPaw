import { useAgentsData, FileListPanel, FileEditor } from "./components";
import styles from "./index.module.less";
import { UploadOutlined, DownloadOutlined } from "@ant-design/icons";
import { Button, Tooltip, message } from "@agentscope-ai/design";
import { workspaceApi } from "../../../api/modules/workspace";
import { useRef } from "react";

export default function WorkspacePage() {
  const {
    files,
    selectedFile,
    dailyMemories,
    expandedMemory,
    fileContent,
    loading,
    workspacePath,
    hasChanges,
    setFileContent,
    fetchFiles,
    handleFileClick,
    handleDailyMemoryClick,
    handleSave,
    handleReset,
  } = useAgentsData();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = async () => {
    try {
      const blob = await workspaceApi.downloadWorkspace();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `workspace-${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      message.success("Workspace downloaded successfully");
    } catch (error) {
      console.error("Download failed:", error);
      message.error(
        "Workspace download failed" + ": " + (error as Error).message,
      );
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if file is zip format
    if (!file.name.toLowerCase().endsWith(".zip")) {
      message.error("Only .zip files are supported for upload");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      message.error(
        `File size exceeds 100MB limit. Current file: ${(file.size / (1024 * 1024)).toFixed(2)}MB`,
      );
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    try {
      const result = await workspaceApi.uploadFile(file);
      if (result.success) {
        message.success("File uploaded successfully");
      } else {
        message.error("File upload failed" + ": " + result.message);
      }
    } catch (error) {
      console.error("Upload failed:", error);
      message.error(
        "File upload failed" + ": " + (error as Error).message,
      );
    } finally {
      // Clear input value to allow re-uploading the same file
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={styles.agentsPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>WorkSpace</h1>
        <div className={styles.workspaceInfo}>
          <p className={styles.workspacePath}>
            Workspace:{" "}
            {workspacePath ||
              (files.length === 0
                ? "No files"
                : "Loading...")}
          </p>
          <div className={styles.actionButtons}>
            <Tooltip
              title="Bootstrap persona, identity, and tool guidance. (ZIP files only, max 100MB)"
              placement="top"
              mouseEnterDelay={0.5}
            >
              <Button
                size="small"
                onClick={handleUploadClick}
                icon={<UploadOutlined />}
              >
                Upload
              </Button>
            </Tooltip>
            <Button
              size="small"
              onClick={handleDownload}
              icon={<DownloadOutlined />}
            >
              Download
            </Button>
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <FileListPanel
          files={files}
          selectedFile={selectedFile}
          dailyMemories={dailyMemories}
          expandedMemory={expandedMemory}
          workspacePath={workspacePath}
          onRefresh={fetchFiles}
          onFileClick={handleFileClick}
          onDailyMemoryClick={handleDailyMemoryClick}
        />

        <FileEditor
          selectedFile={selectedFile}
          fileContent={fileContent}
          loading={loading}
          hasChanges={hasChanges}
          onContentChange={setFileContent}
          onSave={handleSave}
          onReset={handleReset}
        />
      </div>

      <p className={styles.attribution}>Workspace design partly inspired by the OpenClaw project — thank you! 🐾</p>

      {/* Hidden file input - only accepts .zip files up to 100MB */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        style={{ display: "none" }}
        accept=".zip"
        title="Select a ZIP file (max 100MB)"
      />
    </div>
  );
}
