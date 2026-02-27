import { useEffect, useRef, type RefObject } from "react";
import { MarkdownRenderer } from "../markdown-renderer";
import { ChatMessage } from "./types";
import { Loader3D } from "../loader-3d";

const messageRowCls =
  "grid grid-cols-[40px_1fr] gap-3 items-start py-3.5 px-4 rounded-16 bg-panel-strong border border-border mb-4";
const messageRowUserCls =
  "flex flex-row-reverse items-start gap-3 ml-auto max-w-[80%] p-0 bg-transparent border-0 shadow-none";
const messageRowAssistantCls =
  "flex flex-row items-start gap-3 p-0 bg-transparent border-0 shadow-none mr-auto max-w-[80%]";
const messageIconUserCls =
  "w-8 h-8 rounded-8 flex items-center justify-center shrink-0 text-text-primary bg-[linear-gradient(135deg,rgba(124,58,237,0.35),rgba(34,211,238,0.25))] border border-[rgba(124,58,237,0.45)]";
const messageIconAssistantCls =
  "w-8 h-8 rounded-8 flex items-center justify-center shrink-0 text-text-primary bg-[linear-gradient(135deg,rgba(71,85,105,0.4),rgba(51,65,85,0.3))] border border-[rgba(71,85,105,0.45)]";
const messageTextCls = "text-text-primary leading-normal";
const messageTextUserCls =
  "text-left w-fit max-w-full py-3.5 px-4 rounded-16 border border-[rgba(124,58,237,0.35)] bg-[linear-gradient(135deg,rgba(124,58,237,0.2),rgba(34,211,238,0.15))] shadow-[0_2px_8px_rgba(124,58,237,0.1)]";
const messageTextAssistantCls =
  "text-left w-fit max-w-full py-3.5 px-4 rounded-16 border border-[rgba(71,85,105,0.4)] bg-[linear-gradient(135deg,rgba(51,65,85,0.35),rgba(30,41,59,0.28))] shadow-[0_2px_8px_rgba(0,0,0,0.15)]";

interface ChatFeedProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  processingText: string;
  chatFeedRef: RefObject<HTMLDivElement | null>;
  modelLoading?: boolean;
  modelProgress?: number;
  className?: string;
}

export function ChatFeed({ messages, isProcessing, processingText, chatFeedRef, modelLoading, modelProgress, className }: ChatFeedProps) {
  const messageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const previousMessagesLengthRef = useRef(0);

  // When user sends a new message, scroll so that message is brought to the top
  useEffect(() => {
    const container = chatFeedRef.current;
    if (!container) return;

    const currentLength = messages.length;
    const lastMessage = messages[currentLength - 1];
    const isNewUserMessage =
      currentLength > previousMessagesLengthRef.current && lastMessage?.role === "user";

    previousMessagesLengthRef.current = currentLength;

    if (!isNewUserMessage) return;

    const lastUserMessageIndex = currentLength - 1;
    const scrollToMessage = () => {
      const el = messageRefs.current.get(lastUserMessageIndex);
      if (el && container) {
        const scrollTop = container.scrollTop + (el.getBoundingClientRect().top - container.getBoundingClientRect().top);
        container.scrollTop = scrollTop;
      }
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(scrollToMessage);
    });
  }, [messages, chatFeedRef]);

  function renderMessages() {
    if (messages.length === 0 && !isProcessing && !modelLoading) {
      return null;
    }
    
    return (
      <div>
        {messages.length > 0 && messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <div 
              key={`${m.role}-${i}`} 
              ref={(el) => {
                if (el) {
                  messageRefs.current.set(i, el);
                } else {
                  messageRefs.current.delete(i);
                }
              }}
              className={`${messageRowCls} ${isUser ? messageRowUserCls : messageRowAssistantCls}`}
            >
              {!isUser && (
                <div className={messageIconAssistantCls}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
              )}
              <div className={`${messageTextCls} ${isUser ? messageTextUserCls : messageTextAssistantCls}`}>
                <MarkdownRenderer content={m.content || ""} />
              </div>
              {isUser && (
                <div className={messageIconUserCls}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
              )}
            </div>
          );
        })}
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
    <div className={`flex-1 overflow-y-auto overflow-x-hidden py-5 pb-[200px] flex flex-col min-h-0 gap-0 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className ?? ""}`} ref={chatFeedRef}>
      {renderMessages()}
    </div>
  );
}

