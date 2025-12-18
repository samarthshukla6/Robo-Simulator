import React from "react";
import { MarkdownRenderer } from "../markdown-renderer";
import { ChatMessage } from "./types";
import styles from "../../app/page.module.css";

interface ChatFeedProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  processingText: string;
  chatFeedRef: React.RefObject<HTMLDivElement | null>;
}

export function ChatFeed({ messages, isProcessing, processingText, chatFeedRef }: ChatFeedProps) {
  function renderMessages() {
    if (messages.length === 0 && !isProcessing) {
      return <div className={styles.placeholder}>No messages yet. Try a quick prompt to start.</div>;
    }
    
    return (
      <div>
        {messages.length > 0 && messages.map((m, i) => (
          <div key={`${m.role}-${i}`} className={styles.messageRow}>
            <span className={styles.messageRole}>{m.role}</span>
            <div className={styles.messageText}>
              <MarkdownRenderer content={m.content || ""} />
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className={styles.loaderContainer}>
            <div className={styles.loader}>
              <div className={styles.loaderDot}></div>
              <div className={styles.loaderDot}></div>
              <div className={styles.loaderDot}></div>
            </div>
            <p className={styles.loaderText}>{processingText}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.chatFeed} ref={chatFeedRef}>
      {renderMessages()}
    </div>
  );
}

