"use client";

import React, { useState, useEffect } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { SectionToggle } from "../section-toggle";
import { ModelSelector } from "../model-selector";
import styles from "../../app/page.module.css";

interface WelcomeProps {
  onNavigateToSection?: (section: string) => void;
  input?: string;
  onInputChange?: (value: string) => void;
  onSend?: () => void;
  pending?: boolean;
  isFeatureDisabled?: boolean;
  modelId?: string;
  onModelChange?: (modelId: string) => void;
  activeSection?: string;
  onStop?: () => void;
}

export function Welcome({ 
  onNavigateToSection,
  input = "",
  onInputChange,
  onSend,
  pending = false,
  isFeatureDisabled = false,
  modelId,
  onModelChange,
  activeSection,
  onStop,
}: WelcomeProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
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
  const personalizedPlaceholder = firstName 
    ? `Hello ${firstName}, How can I HELP YOU TODAY?`
    : "How can I help you today?";

  const handleEnterSend = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (onSend) {
        onSend();
      }
    }
  };

  const features = [
    {
      id: "chat",
      icon: "💬",
      title: "Chat",
      subtitle: "Text conversations",
      description: "Natural AI conversations with real-time streaming responses.",
      highlights: ["Quick prompts", "Real-time"],
      color: "var(--accent)",
      gradient: "linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(34, 211, 238, 0.15))",
    },
    {
      id: "vision",
      icon: "👁️",
      title: "Vision",
      subtitle: "Image understanding",
      description: "Upload images and ask questions. AI analyzes visual content.",
      highlights: ["Image upload", "Visual analysis"],
      color: "var(--accent-2)",
      gradient: "linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(124, 58, 237, 0.15))",
    },
    {
      id: "structured",
      icon: "📋",
      title: "Structured JSON",
      subtitle: "Generate typed objects",
      description: "Turn prompts into structured JSON objects for plans and specs.",
      highlights: ["Type-safe", "Schema"],
      color: "#f59e0b",
      gradient: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(124, 58, 237, 0.15))",
    },
    {
      id: "embeddings",
      icon: "🔍",
      title: "Embeddings",
      subtitle: "Semantic search & vectors",
      description: "Convert text to vectors for semantic search and visualization.",
      highlights: ["Semantic search", "Vectors"],
      color: "#10b981",
      gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.15))",
    },
  ];

  const handleCardClick = (sectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(sectionId === "chat" ? "home" : sectionId);
    }
  };

  return (
    <div className={styles.welcome}>
      <div className={styles.welcomeContent}>
        <h1 className={styles.welcomeTitle}>Private AI, Your Way</h1>
        <p className={styles.welcomeSubtitle}>
          Experience the power of local AI models running directly in your web browser.
        </p>
      </div>
      
      <div className={styles.heroFeaturesGrid}>
        {features.map((feature) => (
          <div
            key={feature.id}
            className={`${styles.heroFeatureCard} ${hoveredCard === feature.id ? styles.heroFeatureCardHovered : ""}`}
            onMouseEnter={() => setHoveredCard(feature.id)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => handleCardClick(feature.id)}
            data-feature-color={feature.color}
            style={{
              '--feature-color': feature.color,
              '--feature-gradient': feature.gradient,
            } as React.CSSProperties & { '--feature-color': string; '--feature-gradient': string }}
          >
            <div className={styles.heroFeatureIcon}>{feature.icon}</div>
            <div className={styles.heroFeatureContent}>
              <div className={styles.heroFeatureHeader}>
                <h4 className={styles.heroFeatureTitle}>{feature.title}</h4>
                <span className={styles.heroFeatureSubtitle}>{feature.subtitle}</span>
              </div>
              <p className={styles.heroFeatureDescription}>{feature.description}</p>
              <div className={styles.heroFeatureHighlights}>
                {feature.highlights.map((highlight, idx) => (
                  <span key={idx} className={styles.heroFeatureBadge}>
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {onInputChange && onSend && (
        <div className={styles.heroChatInputContainer}>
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
                  {onNavigateToSection && activeSection && (
                    <SectionToggle activeSection={activeSection} onSectionChange={onNavigateToSection} />
                  )}
                </div>
                <div className={styles.chatInputRightActions}>
                  {modelId && onModelChange && activeSection && (
                    <ModelSelector
                      modelId={modelId}
                      onModelChange={onModelChange}
                      activeSection={activeSection}
                      disabled={pending || isFeatureDisabled}
                    />
                  )}
                  {pending && onStop && (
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
      )}
    </div>
  );
}

