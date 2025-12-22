"use client";

import React from "react";
import { Panel } from "../panel";
import { QuickPrompts } from "../chat/quick-prompts";
import { ChatFeed } from "../chat/chat-feed";
import { ChatMessage } from "../chat/types";
import styles from "../../app/page.module.css";

interface ChatSectionProps {
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onQuickPrompt: (prompt: string) => void;
  pending: boolean;
  isProcessing: boolean;
  processingText: string;
  onReset: () => void;
  onStop: () => void;
  chatFeedRef: React.RefObject<HTMLDivElement | null>;
  isFeatureDisabled: boolean;
}

export function ChatSection({
  messages,
  input,
  onInputChange,
  onSend,
  onQuickPrompt,
  pending,
  isProcessing,
  processingText,
  onReset,
  onStop,
  chatFeedRef,
  isFeatureDisabled,
}: ChatSectionProps) {
  const handleEnterSend = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <Panel
      title="Chat"
      caption="Tool-calling friendly text chat"
      actionSlot={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className={styles.badgeMuted}>{pending ? "Responding..." : "Ready"}</span>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onReset}
            disabled={messages.length === 0 && !input.trim()}
          >
            Clear chat
          </button>
        </div>
      }
    >
      <QuickPrompts onPromptClick={onQuickPrompt} disabled={pending || isFeatureDisabled} />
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
          placeholder={isFeatureDisabled ? "Please login to continue..." : "Type a message or pick a quick prompt..."}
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

