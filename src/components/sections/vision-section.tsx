"use client";

import React from "react";
import { Panel } from "../panel";
import { ChatFeed } from "../chat/chat-feed";
import { ChatMessage } from "../chat/types";
import styles from "../../app/page.module.css";

interface VisionSectionProps {
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  pending: boolean;
  isProcessing: boolean;
  processingText: string;
  onReset: () => void;
  onStop: () => void;
  visionImage: string | null;
  onVisionFileChange: (file: File | null) => void;
  chatFeedRef: React.RefObject<HTMLDivElement | null>;
  isFeatureDisabled: boolean;
}

export function VisionSection({
  messages,
  input,
  onInputChange,
  onSend,
  pending,
  isProcessing,
  processingText,
  onReset,
  onStop,
  visionImage,
  onVisionFileChange,
  chatFeedRef,
  isFeatureDisabled,
}: VisionSectionProps) {
  const handleEnterSend = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <Panel
      title="Vision"
      caption="Upload an image + prompt"
      actionSlot={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className={styles.badgeMuted}>{pending ? "Responding..." : "Ready"}</span>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onReset}
            disabled={messages.length === 0 && !input.trim() && !visionImage}
          >
            Clear chat
          </button>
        </div>
      }
    >
      <div className={styles.inputRow}>
        <label className={styles.fileInput}>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onVisionFileChange(e.target.files?.[0] ?? null)}
            disabled={isFeatureDisabled}
          />
          <span>Upload image</span>
        </label>
        {visionImage && (
          <div className={styles.imagePreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={visionImage} alt="Uploaded" />
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => onVisionFileChange(null)}
            >
              Remove
            </button>
          </div>
        )}
      </div>
      <ChatFeed
        messages={messages}
        isProcessing={isProcessing}
        processingText={processingText}
        chatFeedRef={chatFeedRef}
      />
      <div className={styles.inputRow}>
        <input
          className={styles.textInput}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder={isFeatureDisabled ? "Please login to continue..." : "Describe what you want from the image..."}
          disabled={pending || isFeatureDisabled}
          onKeyDown={handleEnterSend}
        />
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onSend}
          disabled={pending || !input.trim() || isFeatureDisabled}
        >
          {pending ? "Streaming..." : "Send"}
        </button>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onStop}
          disabled={!pending}
        >
          Stop
        </button>
      </div>
    </Panel>
  );
}

