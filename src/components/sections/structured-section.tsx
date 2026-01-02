"use client";
import { SectionToggle } from "../section-toggle";
import { ModelPreset } from "@/lib/ai/models";
import { Loader3D } from "../loader-3d";
import { LoadingIcon, SendIcon } from "../icons";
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
                    <LoadingIcon size={18} />
                  ) : (
                    <SendIcon size={18} />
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

