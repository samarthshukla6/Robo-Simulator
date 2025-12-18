"use client";

import React from "react";
import { Panel } from "../panel";
import styles from "../../app/page.module.css";

interface TranscriptionSectionProps {
  transcript: string;
  transcriptError: string;
  transcriptStatus: string;
  recording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onFileUpload: (file: File | null) => void;
  isFeatureDisabled: boolean;
}

export function TranscriptionSection({
  transcript,
  transcriptError,
  transcriptStatus,
  recording,
  onStartRecording,
  onStopRecording,
  onFileUpload,
  isFeatureDisabled,
}: TranscriptionSectionProps) {
  return (
    <Panel
      title="Transcription"
      caption="whisper-base demo"
      actionSlot={<span className={styles.badgeMuted}>Audio → text</span>}
    >
      <p className={styles.panelHelper}>
        Upload audio or record with your mic. Output uses the current system prompt context.
      </p>
      <label className={styles.fileInput}>
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => onFileUpload(e.target.files?.[0] ?? null)}
          disabled={isFeatureDisabled}
        />
        <span>Upload audio</span>
      </label>
      <div className={styles.inputRow}>
        {!recording ? (
          <button type="button" className={styles.primaryButton} onClick={onStartRecording} disabled={isFeatureDisabled}>
            🎙️ Start mic
          </button>
        ) : (
          <button type="button" className={styles.secondaryButton} onClick={onStopRecording}>
            ⏹ Stop & transcribe
          </button>
        )}
        <span className={styles.statusText}>{transcriptStatus}</span>
      </div>
      {transcript && (
        <p className={styles.transcript}>
          <strong>Transcript:</strong> {transcript}
        </p>
      )}
      {transcriptError && <p className={styles.errorText}>{transcriptError}</p>}
    </Panel>
  );
}

