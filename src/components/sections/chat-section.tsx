"use client";

import { useEffect } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { ChatFeed } from "../chat/chat-feed";
import { ChatMessage } from "../chat/types";
import { Welcome } from "../hero/welcome";
import { SectionToggle } from "../section-toggle";
import { ModelSelector } from "../model-selector";
import styles from "../../app/page.module.css";

interface ChatSectionProps {
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  pending: boolean;
  isProcessing: boolean;
  processingText: string;
  onReset: () => void;
  onStop: () => void;
  chatFeedRef: React.RefObject<HTMLDivElement | null>;
  isFeatureDisabled: boolean;
  modelId: string;
  onModelChange: (modelId: string) => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
  modelLoading?: boolean;
  modelProgress?: number;
}

export function ChatSection({
  messages,
  input,
  onInputChange,
  onSend,
  pending,
  isProcessing,
  processingText,
  onReset,
  onStop,
  chatFeedRef,
  isFeatureDisabled,
  modelId,
  onModelChange,
  activeSection,
  onSectionChange,
  modelLoading,
  modelProgress,
}: ChatSectionProps) {
  const { profile, fetchProfile } = useProfile();
  const { user, isAuthenticated } = useAuth0();

  // Fetch profile when authenticated
  useEffect(() => {
    if (isAuthenticated && !profile) {
      fetchProfile();
    }
  }, [isAuthenticated, profile, fetchProfile]);

  // Extract first name
  const getFirstName = () => {
    if (profile?.name) {
      return profile.name.split(' ')[0];
    }
    if (user?.name) {
      return user.name.split(' ')[0];
    }
    return null;
  };

  const firstName = getFirstName();

  const handleEnterSend = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  const showWelcome = messages.length === 0 && !pending;

  return (
    <div className={styles.chatSection}>
      {showWelcome && (
        <div className={styles.chatWelcome}>
          <Welcome />
        </div>
      )}
      
      {messages.length > 0 && (
        <div className={styles.chatHeader}>
          <button
            type="button"
            className={styles.newChatButton}
            onClick={onReset}
            title="New chat"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New chat
          </button>
        </div>
      )}

      <ChatFeed
        messages={messages}
        isProcessing={isProcessing}
        processingText={processingText}
        chatFeedRef={chatFeedRef}
        modelLoading={modelLoading}
        modelProgress={modelProgress}
      />

      <div className={`${styles.chatInputContainer} ${messages.length === 0 && !pending ? styles.centered : ""}`}>
        <div className={styles.chatInputWrapper}>
          <div className={styles.chatInputInner}>
            {!isFeatureDisabled && firstName && !input && (
              <label className={styles.chatInputGreeting}>
                <span className={styles.chatInputGreetingHighlight}>hello {firstName}</span>, How can I help you today?
              </label>
            )}
            <textarea
              className={styles.chatInput}
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder={isFeatureDisabled ? "Please login to continue..." : (!firstName ? "How can I help you today?" : "")}
              disabled={pending || isFeatureDisabled}
              onKeyDown={handleEnterSend}
              rows={1}
            />
            <div className={styles.chatInputBottomBar}>
              <div className={styles.chatInputLeftActions}>
                <SectionToggle activeSection={activeSection} onSectionChange={onSectionChange} />
              </div>
              <div className={styles.chatInputRightActions}>
                <ModelSelector
                  modelId={modelId}
                  onModelChange={onModelChange}
                  activeSection={activeSection}
                  disabled={pending || isFeatureDisabled}
                />
                {pending && (
                  <button
                    type="button"
                    className={styles.chatStopButton}
                    onClick={onStop}
                    title="Stop generation"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="6" width="12" height="12" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  className={styles.chatSendButton}
                  onClick={onSend}
                  disabled={pending || !input.trim() || isFeatureDisabled}
                  title="Send message"
                >
                  {pending ? (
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
    </div>
  );
}
