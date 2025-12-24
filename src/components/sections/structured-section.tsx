"use client";

import React from "react";
import { SectionToggle } from "../section-toggle";
import { ModelPreset } from "@/lib/ai/models";
import { Loader3D } from "../loader-3d";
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
  activeSection: string;
  onSectionChange: (section: string) => void;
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
  activeSection,
  onSectionChange,
}: StructuredSectionProps) {
  const handleEnterSend = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && event.ctrlKey) {
      event.preventDefault();
      onRunStructured();
    }
  };

  return (
    <div className={styles.structuredSection}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Structured JSON</h2>
        <span className={styles.badgeMuted}>{selectedPreset.label}</span>
      </div>
      <p className={styles.panelHelper}>
        Describe the JSON you want. The model returns a typed object (title, summary, steps)
        using your current system prompt. Press Ctrl+Enter to generate.
      </p>
      
      <div className={styles.chatInputContainer}>
        <div className={styles.chatInputWrapper}>
          <div className={styles.chatInputInner}>
            <textarea
              className={styles.chatInput}
              value={structuredPrompt}
              onChange={(e) => onStructuredPromptChange(e.target.value)}
              disabled={isFeatureDisabled || structuredLoading}
              placeholder={isFeatureDisabled ? "Please login to continue..." : "Describe the JSON structure you want (e.g., 'Create a project plan with title, summary, and steps')..."}
              onKeyDown={handleEnterSend}
              rows={3}
            />
            <div className={styles.chatInputBottomBar}>
              <div className={styles.chatInputLeftActions}>
                <SectionToggle activeSection={activeSection} onSectionChange={onSectionChange} />
              </div>
              <div className={styles.chatInputRightActions}>
                <button 
                  type="button" 
                  className={styles.chatSendButton} 
                  onClick={onRunStructured} 
                  disabled={isFeatureDisabled || structuredLoading || isProcessing}
                  title="Generate JSON (Ctrl+Enter)"
                >
                  {structuredLoading || isProcessing ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.inputRow}>
        {structuredResult && !structuredLoading && !isProcessing && <span className={styles.badge}>Ready</span>}
        {structuredError && <span className={styles.badgeMuted}>Error</span>}
        {copySuccess && <span className={styles.badge} style={{ background: "var(--accent-2)", color: "var(--bg)" }}>Copied!</span>}
      </div>
      {(structuredLoading || isProcessing) && (
        <Loader3D message="preparing json..." />
      )}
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
    </div>
  );
}

