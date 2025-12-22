"use client";

import React from "react";
import { Panel } from "../panel";
import { ModelPreset } from "@/lib/ai/models";
import styles from "../../app/page.module.css";

interface StructuredSectionProps {
  structuredPrompt: string;
  onStructuredPromptChange: (value: string) => void;
  onRunStructured: () => void;
  structuredResult: object | null;
  structuredError: string;
  structuredLoading: boolean;
  isProcessing: boolean;
  selectedPreset: ModelPreset;
  onCopy: () => void;
  onDownload: () => void;
  copySuccess: boolean;
  isFeatureDisabled: boolean;
}

export function StructuredSection({
  structuredPrompt,
  onStructuredPromptChange,
  onRunStructured,
  structuredResult,
  structuredError,
  structuredLoading,
  isProcessing,
  selectedPreset,
  onCopy,
  onDownload,
  copySuccess,
  isFeatureDisabled,
}: StructuredSectionProps) {
  return (
    <Panel
      title="Structured JSON"
      caption="generateObject playground"
      actionSlot={<span className={styles.badgeMuted}>{selectedPreset.label}</span>}
    >
      <p className={styles.panelHelper}>
        Describe the JSON you want. The model returns a typed object (title, summary, steps)
        using your current system prompt.
      </p>
      <textarea
        className={styles.textArea}
        value={structuredPrompt}
        onChange={(e) => onStructuredPromptChange(e.target.value)}
        disabled={isFeatureDisabled || structuredLoading}
        placeholder={isFeatureDisabled ? "Please login to continue using this feature..." : undefined}
      />
      <div className={styles.inputRow}>
        <button 
          type="button" 
          className={styles.primaryButton} 
          onClick={onRunStructured} 
          disabled={isFeatureDisabled || structuredLoading || isProcessing}
        >
          {structuredLoading || isProcessing ? "Generating..." : "Generate JSON"}
        </button>
        {structuredResult && !structuredLoading && <span className={styles.badge}>Ready</span>}
        {structuredError && <span className={styles.badgeMuted}>Error</span>}
        {copySuccess && <span className={styles.badge} style={{ background: "var(--accent-2)", color: "var(--bg)" }}>Copied!</span>}
      </div>
      {structuredError && <p className={styles.errorText}>{structuredError}</p>}
      {structuredResult && (
        <div className={styles.jsonViewer}>
          <div className={styles.jsonActionRow}>
            <button 
              type="button" 
              className={styles.jsonActionButton}
              onClick={onCopy}
              title="Copy to clipboard"
            >
              Copy
            </button>
            <button 
              type="button" 
              className={styles.jsonActionButton}
              onClick={onDownload}
              title="Download as JSON file"
            >
              Download
            </button>
          </div>
          <pre className={styles.jsonCodeBlock}>
            {JSON.stringify(structuredResult, null, 2)}
          </pre>
        </div>
      )}
    </Panel>
  );
}

