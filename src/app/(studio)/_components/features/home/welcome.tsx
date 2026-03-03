"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useProfile } from "@/hooks/useProfile";
import { useUser } from "@auth0/nextjs-auth0/client";
import { SectionToggle } from "@/studio/_components/common/section-toggle";
import { ModelSelector } from "@/studio/_components/common/model-selector";
import { StopIcon, LoadingIcon, SendIcon } from "@/studio/_components/common/icons";
import styles from "@/app/page.module.css";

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
  const { user } = useUser();
  const isAuthenticated = !!user;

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
  // const personalizedPlaceholder = firstName 
  //   ? `Hello ${firstName}, How can I HELP YOU TODAY?`
  //   : "How can I help you today?";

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
      icon: "/chat.png",
      title: "Chat",
      subtitle: "Text conversations",
      description: "Natural AI conversations with real-time streaming responses.",
      highlights: ["Quick prompts", "Real-time"],
      color: "var(--accent)",
      gradient: "linear-gradient(135deg, rgba(131, 106, 228, 0.2), rgba(61, 156, 196, 0.15))",
    },
    {
      id: "vision",
      icon: "/vision.png",
      title: "Vision",
      subtitle: "Image understanding",
      description: "Upload images and ask questions. AI analyzes visual content.",
      highlights: ["Image upload", "Visual analysis"],
      color: "var(--accent-2)",
      gradient: "linear-gradient(135deg, rgba(61, 156, 196, 0.2), rgba(131, 106, 228, 0.15))",
    },
    {
      id: "structured",
      icon: "/json.webp",
      title: "Structured JSON",
      subtitle: "Generate typed objects",
      description: "Turn prompts into structured JSON objects for plans and specs.",
      highlights: ["Type-safe", "Schema"],
      color: "#f59e0b",
      gradient: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(131, 106, 228, 0.15))",
    },
    {
      id: "embeddings",
      icon: "/embed.webp",
      title: "Embeddings",
      subtitle: "Semantic search & vectors",
      description: "Convert text to vectors for semantic search and visualization.",
      highlights: ["Semantic search", "Vectors"],
      color: "var(--success)",
      gradient: "linear-gradient(135deg, rgba(103, 205, 128, 0.2), rgba(61, 156, 196, 0.15))",
    },
  ];

  const handleCardClick = (sectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(sectionId === "chat" ? "home" : sectionId);
    }
  };

  const scrollToInput = () => document.querySelector(`.${styles.heroChatInputContainer}`)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className={styles.welcome}>
      <div className={styles.welcomeContent}>
        <h1 className={styles.welcomeTitle}>
          <span className={styles.welcomeTitleMain}>Solo</span>{" "}
          <span className={styles.welcomeTitleHighlight}>Studio</span>
        </h1>
        <p className={styles.welcomeSubtitle}>
          Your physical AI playground and tuning platform
        </p>
        <div className={styles.heroCtaRow}>
          <button type="button" className={styles.heroCtaPrimary} onClick={() => onNavigateToSection?.("finetune")}>
            Start Training
          </button>
          <button type="button" className={styles.heroCtaSecondary} onClick={scrollToInput}>
            Explore Playground
          </button>
        </div>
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
            {/* Video Background */}
            <video
              className={styles.heroFeatureVideo}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            >
              <source 
                src={
                  feature.id === "chat"
                    ? "https://res.cloudinary.com/dieqeeczp/video/upload/v1770055176/chatting_zhv2xa.mp4"
                    : feature.id === "vision"
                    ? "https://res.cloudinary.com/dieqeeczp/video/upload/v1770055008/vision_cxntw4.mp4"
                    : feature.id === "embeddings"
                    ? "https://res.cloudinary.com/dieqeeczp/video/upload/v1770054239/embedvideo_osgzjr.mp4"
                    : "https://res.cloudinary.com/dieqeeczp/video/upload/v1770053532/video1_yqkwwr.mp4"
                } 
                type="video/mp4" 
              />
            </video>
            
            {/* Overlay for text readability */}
            <div className={styles.heroFeatureOverlay} />
            
            {/* Content */}
            <div className={styles.heroFeatureIcon}>
              <Image 
                src={feature.icon} 
                alt={feature.title}
                width={40}
                height={40}
                style={{ objectFit: "contain" }}
              />
            </div>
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
      )}
    </div>
  );
}

