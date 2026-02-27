"use client";

import { useEffect } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { ChatFeed } from "../chat/chat-feed";
import { ChatMessage } from "../chat/types";
import { Welcome } from "../hero/welcome";
import { SectionToggle } from "../section-toggle";
import { ModelSelector } from "../model-selector";
import { PlusIcon, StopIcon, LoadingIcon, SendIcon } from "../icons";

const chatSectionCls =
  "flex flex-col h-[calc(100vh-140px)] max-w-[1200px] mx-auto w-full relative overflow-hidden";
const chatWelcomeCls =
  "flex-1 flex items-center justify-center py-10 px-5 min-h-0 max-md:py-5 max-md:px-4";
const chatHeaderCls =
  "flex items-center py-3 mb-4 shrink-0";
const newChatButtonCls =
  "flex items-center gap-2 py-2 px-4 rounded-8 border border-border bg-panel-strong text-text-primary text-14 cursor-pointer transition-all duration-200 ease hover:bg-panel hover:border-accent";
const chatInputContainerCls =
  "sticky bottom-0 left-0 right-0 py-5 bg-transparent mt-0 transition-all duration-[0.4s] ease-[cubic-bezier(0.4,0,0.2,1)] z-10 border-t-0 flex-shrink-0";
const chatInputWrapperCls =
  "max-w-[1200px] mx-auto w-full";
const chatInputInnerCls =
  "font-aspekta relative rounded-16 border border-border bg-panel shadow-[0_2px_12px_rgba(0,0,0,0.1)] overflow-hidden transition-all duration-200 ease p-0 focus-within:shadow-[0_2px_12px_rgba(0,0,0,0.15)] focus-within:border-accent";
const chatInputGreetingCls =
  "font-aspekta absolute top-[18px] left-6 pointer-events-none text-15 text-text-secondary z-[1] transition-opacity duration-200 ease";
const chatInputGreetingHighlightCls =
  "bg-gradient-to-br from-accent to-accent-2 bg-clip-text text-transparent";
const chatInputCls =
  "font-aspekta w-full min-h-[60px] max-h-[300px] pt-[18px] px-6 pb-2 border-0 bg-transparent text-text-primary text-15 resize-none relative z-[2] overflow-y-auto transition-all duration-200 ease focus:outline-none";
const chatInputBottomBarCls =
  "flex items-center justify-between py-2 px-3 border-t border-border bg-transparent max-md:flex-wrap max-md:gap-2";
const chatInputLeftActionsCls =
  "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatInputRightActionsCls =
  "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatSendButtonCls =
  "w-8 h-8 rounded-8 border-0 bg-accent text-white flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:enabled:bg-accent-2 hover:enabled:scale-105 disabled:opacity-50 disabled:cursor-not-allowed";
const chatStopButtonCls =
  "w-8 h-8 rounded-8 border border-border bg-transparent text-text-secondary flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:bg-panel-strong hover:text-text-primary";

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
    <div className={chatSectionCls}>
      {showWelcome && (
        <div className={chatWelcomeCls}>
          <Welcome />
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

      <ChatFeed
        messages={messages}
        isProcessing={isProcessing}
        processingText={processingText}
        chatFeedRef={chatFeedRef}
        modelLoading={modelLoading}
        modelProgress={modelProgress}
      />

      <div className={chatInputContainerCls}>
        <div className={chatInputWrapperCls}>
          <div className={chatInputInnerCls}>
            {!isFeatureDisabled && firstName && !input && (
              <label className={chatInputGreetingCls}>
                <span className={chatInputGreetingHighlightCls}>Hello {firstName}</span>, How can I help you today?
              </label>
            )}
            <textarea
              className={chatInputCls}
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              placeholder={isFeatureDisabled ? "Please login to continue..." : (!firstName ? "How can I help you today?" : "")}
              disabled={pending || isFeatureDisabled}
              onKeyDown={handleEnterSend}
              rows={1}
            />
            <div className={chatInputBottomBarCls}>
              <div className={chatInputLeftActionsCls}>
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
