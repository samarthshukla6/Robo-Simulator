import { useEffect, useRef, type RefObject } from "react";
import { MarkdownRenderer } from "../markdown-renderer";
import { ChatMessage } from "./types";
import { Loader3D } from "../loader-3d";
import styles from "../../app/page.module.css";

interface ChatFeedProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  processingText: string;
  chatFeedRef: RefObject<HTMLDivElement | null>;
  modelLoading?: boolean;
  modelProgress?: number;
}

export function ChatFeed({ messages, isProcessing, processingText, chatFeedRef, modelLoading, modelProgress }: ChatFeedProps) {
  const previousMessagesLengthRef = useRef(0);
  const messageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // Scroll to latest query when user sends a new message
  useEffect(() => {
    if (!chatFeedRef.current) return;

    // Check if a new user message was added
    const currentMessagesLength = messages.length;
    const lastMessage = messages[messages.length - 1];
    const isNewUserMessage = 
      currentMessagesLength > previousMessagesLengthRef.current && 
      lastMessage?.role === "user";

    if (isNewUserMessage) {
      // Find the index of the last user message
      const lastUserMessageIndex = messages.length - 1;
      
      // Scroll to that message so it appears at the top
      // Use a small delay to ensure DOM is updated
      setTimeout(() => {
        const messageElement = messageRefs.current.get(lastUserMessageIndex);
        if (messageElement && chatFeedRef.current) {
          const container = chatFeedRef.current;
          const containerRect = container.getBoundingClientRect();
          const messageRect = messageElement.getBoundingClientRect();
          
          // Calculate scroll position: current scroll + (message top relative to container top)
          const scrollTop = container.scrollTop + (messageRect.top - containerRect.top);
          
          container.scrollTop = scrollTop;
        }
      }, 10);
    }

    previousMessagesLengthRef.current = currentMessagesLength;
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
              className={`${styles.messageRow} ${isUser ? styles.messageRowUser : styles.messageRowAssistant}`}
            >
              {!isUser && (
                <div className={styles.messageIcon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
              )}
              <div className={`${styles.messageText} ${isUser ? styles.messageTextUser : styles.messageTextAssistant}`}>
                <MarkdownRenderer content={m.content || ""} />
              </div>
              {isUser && (
                <div className={styles.messageIcon}>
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
    <div className={styles.chatFeed} ref={chatFeedRef}>
      {renderMessages()}
    </div>
  );
}

