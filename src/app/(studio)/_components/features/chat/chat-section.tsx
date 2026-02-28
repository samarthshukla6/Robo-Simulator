"use client";

import { useEffect } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useUser } from "@auth0/nextjs-auth0/client";
import { ChatFeed } from "./chat-feed";
import { ChatMessage } from "./types";
import { Welcome } from "../home/welcome";
import { SectionToggle } from "@/app/(studio)/_components/common/section-toggle";
import { ModelSelector } from "@/app/(studio)/_components/common/model-selector";
import { PlusIcon, StopIcon, LoadingIcon, SendIcon } from "@/app/(studio)/_components/common/icons";
import styles from "@/app/page.module.css";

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
  const { user } = useUser();
  const isAuthenticated = !!user;

  useEffect(() => {
    if (isAuthenticated && !profile) {
      fetchProfile();
    }
  }, [isAuthenticated, profile, fetchProfile]);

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
            <PlusIcon size={16} />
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
                <span className={styles.chatInputGreetingHighlight}>Hello {firstName}</span>, How can I help you today?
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
                    <StopIcon size={16} />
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
    </div>
  );
}
