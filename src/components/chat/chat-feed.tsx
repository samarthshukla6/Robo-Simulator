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
  const userScrolledUpRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const lastScrollHeightRef = useRef(0);
  const isScrollingProgrammaticallyRef = useRef(false);
  const programmaticScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Track user scroll behavior - simpler and more reliable approach
  useEffect(() => {
    if (!chatFeedRef.current) return;

    const handleScroll = () => {
      if (!chatFeedRef.current) return;
      
      const { scrollTop, scrollHeight, clientHeight } = chatFeedRef.current;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      const isAtBottom = distanceFromBottom < 50;
      
      // If this scroll was triggered programmatically, just update refs
      // DO NOT change userScrolledUpRef - only user actions should change it
      if (isScrollingProgrammaticallyRef.current) {
        isScrollingProgrammaticallyRef.current = false;
        lastScrollTopRef.current = scrollTop;
        lastScrollHeightRef.current = scrollHeight;
        return;
      }
      
      // This is a user-initiated scroll
      // Simple logic: if user is NOT at bottom, they've scrolled up
      if (!isAtBottom) {
        userScrolledUpRef.current = true;
      } else {
        // User manually scrolled back to bottom, allow auto-scroll again
        userScrolledUpRef.current = false;
      }
      
      lastScrollTopRef.current = scrollTop;
      lastScrollHeightRef.current = scrollHeight;
    };

    const container = chatFeedRef.current;
    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [chatFeedRef]);

  // Auto-scroll to bottom when content changes or is being processed
  useEffect(() => {
    if (!chatFeedRef.current) return;

    const scrollToBottom = () => {
      // Don't auto-scroll if user has scrolled up
      if (userScrolledUpRef.current) {
        return;
      }

      if (chatFeedRef.current) {
        // Double-check user is at bottom before scrolling
        const { scrollTop, scrollHeight, clientHeight } = chatFeedRef.current;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        
        // Only scroll if user is at or very near bottom (within 50px)
        // This ensures we don't force scroll when user has scrolled up
        if (distanceFromBottom < 50) {
          // Mark as programmatic scroll before doing it
          isScrollingProgrammaticallyRef.current = true;
          
          // Clear any existing timeout for programmatic scroll flag
          if (programmaticScrollTimeoutRef.current) {
            clearTimeout(programmaticScrollTimeoutRef.current);
          }
          
          chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
          lastScrollTopRef.current = chatFeedRef.current.scrollTop;
          lastScrollHeightRef.current = chatFeedRef.current.scrollHeight;
          
          // Reset the flag after a short delay to allow scroll event to process
          programmaticScrollTimeoutRef.current = setTimeout(() => {
            isScrollingProgrammaticallyRef.current = false;
          }, 50);
        }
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
      if (programmaticScrollTimeoutRef.current) {
        clearTimeout(programmaticScrollTimeoutRef.current);
      }
    };
  }, [messages, isProcessing, modelLoading, chatFeedRef]);

  // Additional effect to handle continuous scrolling during streaming
  useEffect(() => {
    if (!isProcessing || !chatFeedRef.current) return;

    const interval = setInterval(() => {
      // Completely stop auto-scrolling if user has scrolled up
      if (userScrolledUpRef.current) {
        return;
      }

      if (chatFeedRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = chatFeedRef.current;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        
        // Only auto-scroll if user is at the bottom (within 50px)
        // This ensures we don't force scroll when user has scrolled up
        const isNearBottom = distanceFromBottom < 50;
        
        if (isNearBottom) {
          // Mark as programmatic scroll before doing it
          isScrollingProgrammaticallyRef.current = true;
          
          // Clear any existing timeout for programmatic scroll flag
          if (programmaticScrollTimeoutRef.current) {
            clearTimeout(programmaticScrollTimeoutRef.current);
          }
          
          chatFeedRef.current.scrollTop = scrollHeight;
          lastScrollTopRef.current = chatFeedRef.current.scrollTop;
          lastScrollHeightRef.current = chatFeedRef.current.scrollHeight;
          
          // Reset the flag after a short delay to allow scroll event to process
          programmaticScrollTimeoutRef.current = setTimeout(() => {
            isScrollingProgrammaticallyRef.current = false;
          }, 50);
        }
      }
    }, 100);

    return () => {
      clearInterval(interval);
      if (programmaticScrollTimeoutRef.current) {
        clearTimeout(programmaticScrollTimeoutRef.current);
      }
    };
  }, [isProcessing, chatFeedRef]);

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

