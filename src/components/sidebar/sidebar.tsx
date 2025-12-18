"use client";

import React from "react";
import Image from "next/image";
import { MODEL_PRESETS } from "@/lib/ai/models";
import styles from "../../app/page.module.css";

const navSections = [
  { id: "guide", label: "User guide" },
  { id: "chat", label: "Chat (text)" },
  { id: "vision", label: "Vision" },
  { id: "structured", label: "Structured JSON" },
  { id: "embeddings", label: "Embeddings" },
  { id: "transcription", label: "Transcription" },
];

interface SidebarProps {
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  modelId: string;
  onModelChange: (modelId: string) => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
  modelLoading: boolean;
  modelProgress: number;
}

export function Sidebar({
  theme,
  onThemeChange,
  modelId,
  onModelChange,
  activeSection,
  onSectionChange,
  modelLoading,
  modelProgress,
}: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brandRow}>
        <div className={styles.brandMark}>
          <Image src="/logo.jpg" alt="Solo-Start logo" width={44} height={44} className={styles.brandLogo} />
        </div>
        <div>
          <p className={styles.brandEyebrow}>Local-first cockpit</p>
          <h1 className={styles.brandTitle}>Solo-Start</h1>
          <p className={styles.brandTagline}>Launch smarter, faster.</p>
        </div>
      </div>

      <div className={styles.sidebarControls}>
        <div className={styles.controlGroup}>
          <label className={styles.label}>Theme</label>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
        <div className={styles.controlGroup}>
          <label className={styles.label}>Model</label>
          <select
            className={styles.select}
            value={modelId}
            onChange={(e) => onModelChange(e.target.value)}
          >
            {MODEL_PRESETS.filter((p) =>
              activeSection === "vision" ? p.kind === "vision" : p.kind === "webllm",
            ).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.navWrapper}>
        <p className={styles.label}>Sections</p>
        <nav className={styles.navList}>
          {navSections.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.navItem} ${
                activeSection === item.id ? styles.navItemActive : ""
              }`}
              onClick={() => onSectionChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className={styles.mobileSwitch}>
          <label className={styles.label} htmlFor="section-switch">
            Quick switch
          </label>
          <select
            id="section-switch"
            className={styles.select}
            value={activeSection}
            onChange={(e) => onSectionChange(e.target.value)}
          >
            {navSections.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.sidebarHint}>
        <p className={styles.hintTitle}>Pilot notes</p>
        <p className={styles.hintBody}>
          Choose a section to focus. Chat supports tools and vision; JSON panel is for
          structure; embeddings and transcription sit beside for quick prototyping.
        </p>
        {modelLoading && (
          <div className={styles.progressWrap}>
            <div className={styles.progressBar} style={{ width: `${Math.round(modelProgress)}%` }} />
            <span className={styles.progressText}>Loading model… {Math.round(modelProgress)}%</span>
          </div>
        )}
      </div>
    </aside>
  );
}

