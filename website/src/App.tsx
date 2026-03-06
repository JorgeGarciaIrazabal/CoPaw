import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { loadSiteConfig, type SiteConfig } from "./config";
import { Home } from "./pages/Home";
import { Docs } from "./pages/Docs";
import { ReleaseNotes } from "./pages/ReleaseNotes";
import "./index.css";

export default function App() {
  const [config, setConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    loadSiteConfig().then(setConfig);
  }, []);

  if (!config) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-muted)",
        }}
      >
        Docs
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home config={config} />} />
      <Route path="/docs" element={<Navigate to="/docs/intro" replace />} />
      <Route path="/docs/:slug" element={<Docs config={config} />} />
      <Route path="/release-notes" element={<ReleaseNotes config={config} />} />
    </Routes>
  );
}
