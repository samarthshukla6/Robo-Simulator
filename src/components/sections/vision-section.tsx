"use client";

import { useRef } from "react";
import { ChatFeed } from "../chat/chat-feed";
import { ChatMessage } from "../chat/types";
import { SectionToggle } from "../section-toggle";
import { ModelSelector } from "../model-selector";
import { PlusIcon, StopIcon, LoadingIcon, SendIcon, CloseIcon } from "../icons";

const chatHeaderCls = "flex items-center py-3 mb-4 shrink-0";
const newChatButtonCls =
  "flex items-center gap-2 py-2 px-4 rounded-8 border border-border bg-panel-strong text-text-primary text-14 cursor-pointer transition-all duration-200 ease hover:bg-panel hover:border-accent";
const chatInputContainerCls =
  "sticky bottom-0 left-0 right-0 py-5 bg-transparent mt-0 transition-all duration-[0.4s] ease-[cubic-bezier(0.4,0,0.2,1)] z-10 border-t-0 flex-shrink-0";
const chatInputWrapperCls = "max-w-[1200px] mx-auto w-full";
const chatInputInnerCls =
  "font-aspekta relative rounded-16 border border-border bg-panel shadow-[0_2px_12px_rgba(0,0,0,0.1)] overflow-hidden transition-all duration-200 ease p-0 focus-within:shadow-[0_2px_12px_rgba(0,0,0,0.15)] focus-within:border-accent";
const chatInputCls =
  "font-aspekta w-full min-h-[60px] max-h-[300px] pt-[18px] px-6 pb-2 border-0 bg-transparent text-text-primary text-15 resize-none relative z-[2] overflow-y-auto transition-all duration-200 ease focus:outline-none";
const chatInputBottomBarCls =
  "flex items-center justify-between py-2 px-3 border-t border-border bg-transparent max-md:flex-wrap max-md:gap-2";
const chatInputLeftActionsCls = "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatInputRightActionsCls = "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatSendButtonCls =
  "w-8 h-8 rounded-8 border-0 bg-accent text-white flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:enabled:bg-accent-2 hover:enabled:scale-105 disabled:opacity-50 disabled:cursor-not-allowed";
const chatStopButtonCls =
  "w-8 h-8 rounded-8 border border-border bg-transparent text-text-secondary flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:bg-panel-strong hover:text-text-primary";

const visionSectionCls =
  "flex flex-col h-[calc(100vh-140px)] max-w-[1200px] mx-auto w-full gap-5 pb-0 relative overflow-hidden";
const visionInfoCls = "flex items-center justify-center py-6 px-5 shrink-0";
const visionInfoTextCls =
  "text-text-primary text-15 font-medium text-center m-0 py-3 px-5 rounded-xl bg-[linear-gradient(135deg,rgba(124,58,237,0.12),rgba(34,211,238,0.08))] border border-border tracking-[0.2px] inline-flex items-center gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.1)] transition-all duration-200 ease";
const visionImageSectionCls = "mb-4 shrink-0 z-[1] relative p-0 flex justify-start items-center";
const visionUploadButtonCls =
  "flex items-center gap-2 py-3 px-5 rounded-xl border border-border bg-panel-strong text-text-primary text-14 cursor-pointer transition-all duration-200 ease hover:enabled:bg-panel hover:enabled:border-accent disabled:opacity-50 disabled:cursor-not-allowed";
const visionImagePreviewCls =
  "relative rounded-8 overflow-hidden border border-border inline-block max-w-[200px]";
const visionImagePreviewImgCls = "w-full max-w-[200px] max-h-[150px] object-contain block";
const visionImageRemoveCls =
  "absolute top-3 right-3 w-8 h-8 rounded-8 border border-border bg-panel text-text-primary flex items-center justify-center cursor-pointer transition-all duration-200 ease hover:bg-panel-strong hover:border-accent";
const visionMediaButtonCls =
  "w-8 h-8 rounded-8 border border-transparent bg-transparent text-text-secondary flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:enabled:bg-panel-strong hover:enabled:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed";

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
    <div className={visionSectionCls}>
      {showWelcome && (
        <div className={visionInfoCls}>
          <p className={`${visionInfoTextCls} visionInfoText`}>
            Upload images and get local results
          </p>
        </div>
      )}

      {messages.length > 0 && (
        <div className={chatHeaderCls}>
          <button
            type="button"
            className={newChatButtonCls}
            onClick={onReset}
            title="New chat"
          >
            <PlusIcon size={16} />
            New chat
          </button>
        </div>
      )}

      <div className={visionImageSectionCls}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => onVisionFileChange(e.target.files?.[0] ?? null)}
          disabled={isFeatureDisabled}
          style={{ display: "none" }}
        />
        {visionImage ? (
          <div className={visionImagePreviewCls}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={visionImage} alt="Uploaded" className={visionImagePreviewImgCls} />
            <button
              type="button"
              className={visionImageRemoveCls}
              onClick={() => onVisionFileChange(null)}
              title="Remove image"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={visionUploadButtonCls}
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
        className="mb-0"
      />

      <div className={chatInputContainerCls}>
        <div className={chatInputWrapperCls}>
          <div className={chatInputInnerCls}>
            <textarea
              className={chatInputCls}
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder={isFeatureDisabled ? "Please login to continue..." : "Describe what you want from the image..."}
              disabled={pending || isFeatureDisabled}
              onKeyDown={handleEnterSend}
              rows={1}
            />
            <div className={chatInputBottomBarCls}>
              <div className={chatInputLeftActionsCls}>
                <button
                  type="button"
                  className={visionMediaButtonCls}
                  onClick={handleFileClick}
                  disabled={isFeatureDisabled || pending}
                  title="Add image"
                >
                  <PlusIcon size={16} />
                </button>
                <SectionToggle activeSection={activeSection} onSectionChange={onSectionChange} />
              </div>
              <div className={chatInputRightActionsCls}>
                <ModelSelector
                  modelId={modelId}
                  onModelChange={onModelChange}
                  activeSection={activeSection}
                  disabled={pending || isFeatureDisabled}
                />
                {pending && (
                  <button
                    type="button"
                    className={chatStopButtonCls}
                    onClick={onStop}
                    title="Stop generation"
                  >
                    <StopIcon size={16} />
                  </button>
                )}
                <button
                  type="button"
                  className={chatSendButtonCls}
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
