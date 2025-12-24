import React, { useEffect, useRef } from "react";
import { MarkdownRenderer } from "../markdown-renderer";
import { ChatMessage } from "./types";
import { Loader3D } from "../loader-3d";
import styles from "../../app/page.module.css";

interface ChatFeedProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  processingText: string;
  chatFeedRef: React.RefObject<HTMLDivElement | null>;
  modelLoading?: boolean;
  modelProgress?: number;
}

export function ChatFeed({ messages, isProcessing, processingText, chatFeedRef, modelLoading, modelProgress }: ChatFeedProps) {
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-scroll to bottom when content changes or is being processed
  useEffect(() => {
    if (!chatFeedRef.current) return;

    const scrollToBottom = () => {
      if (chatFeedRef.current) {
        chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
      }
    };

    // Clear any existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Use requestAnimationFrame for smooth scrolling during streaming
    const rafId = requestAnimationFrame(() => {
      scrollToBottom();
      // Also set a small timeout to ensure scroll happens after DOM updates
      scrollTimeoutRef.current = setTimeout(scrollToBottom, 50);
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [messages, isProcessing, modelLoading, chatFeedRef]);

  // Additional effect to handle continuous scrolling during streaming
  useEffect(() => {
    if (!isProcessing || !chatFeedRef.current) return;

    const interval = setInterval(() => {
      if (chatFeedRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = chatFeedRef.current;
        // Only auto-scroll if user is near the bottom (within 100px)
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
        if (isNearBottom) {
          chatFeedRef.current.scrollTop = scrollHeight;
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isProcessing, chatFeedRef]);

  function renderMessages() {
    if (messages.length === 0 && !isProcessing && !modelLoading) {
      return null;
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
        {(isProcessing || modelLoading) && (
          <Loader3D 
            message={modelLoading ? "loading model..." : (processingText || "response is being processed...")} 
            modelLoading={modelLoading}
            modelProgress={modelProgress}
          />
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

