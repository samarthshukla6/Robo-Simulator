"use client";

import { useRef } from "react";
import { ChatFeed } from "../chat/chat-feed";
import { ChatMessage } from "../chat/types";
import { SectionToggle } from "@/app/(studio)/_components/common/section-toggle";
import { ModelSelector } from "@/app/(studio)/_components/common/model-selector";
import { PlusIcon, StopIcon, LoadingIcon, SendIcon, CloseIcon } from "@/app/(studio)/_components/common/icons";
import styles from "@/app/page.module.css";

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
  modelId: string;
  onModelChange: (modelId: string) => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
  modelLoading?: boolean;
  modelProgress?: number;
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
  modelId,
  onModelChange,
  activeSection,
  onSectionChange,
  modelLoading,
  modelProgress,
}: VisionSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEnterSend = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const showWelcome = messages.length === 0 && !pending;

  return (
    <div className={styles.visionSection}>
      {showWelcome && (
        <div className={styles.visionInfo}>
          <p className={styles.visionInfoText}>
            Upload images and get local results
          </p>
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

      <div className={styles.visionImageSection}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => onVisionFileChange(e.target.files?.[0] ?? null)}
          disabled={isFeatureDisabled}
          style={{ display: "none" }}
        />
        {visionImage ? (
          <div className={styles.visionImagePreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={visionImage} alt="Uploaded" />
            <button
              type="button"
              className={styles.visionImageRemove}
              onClick={() => onVisionFileChange(null)}
              title="Remove image"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={styles.visionUploadButton}
            onClick={handleFileClick}
            disabled={isFeatureDisabled}
          >
            <PlusIcon size={20} />
            Upload image
          </button>
        )}
      </div>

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
            <textarea
              className={styles.chatInput}
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder={isFeatureDisabled ? "Please login to continue..." : "Describe what you want from the image..."}
              disabled={pending || isFeatureDisabled}
              onKeyDown={handleEnterSend}
              rows={1}
            />
            <div className={styles.chatInputBottomBar}>
              <div className={styles.chatInputLeftActions}>
                <button
                  type="button"
                  className={styles.visionMediaButton}
                  onClick={handleFileClick}
                  disabled={isFeatureDisabled || pending}
                  title="Add image"
                >
                  <PlusIcon size={16} />
                </button>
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
