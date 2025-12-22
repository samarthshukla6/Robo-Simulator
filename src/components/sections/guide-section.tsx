"use client";

import React, { useState } from "react";
import { Panel } from "../panel";
import styles from "../../app/page.module.css";

interface GuideSectionProps {
  onNavigateToSection?: (section: string) => void;
}

export function GuideSection({ onNavigateToSection }: GuideSectionProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const features = [
    {
      id: "chat",
      icon: "💬",
      title: "Chat",
      subtitle: "Text conversations",
      description: "Have natural conversations with AI. Use quick prompts or type your own messages. Responses stream in real-time.",
      highlights: ["Quick prompt bubbles", "Real-time streaming", "Stop anytime"],
      color: "var(--accent)",
      gradient: "linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(34, 211, 238, 0.15))",
    },
    {
      id: "vision",
      icon: "👁️",
      title: "Vision",
      subtitle: "Image understanding",
      description: "Upload images and ask questions. The AI analyzes visual content, describes scenes, reads text, and understands context.",
      highlights: ["Image upload", "Visual analysis", "Context understanding"],
      color: "var(--accent-2)",
      gradient: "linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(124, 58, 237, 0.15))",
    },
    {
      id: "structured",
      icon: "📋",
      title: "Structured JSON",
      subtitle: "Generate typed objects",
      description: "Turn prompts into structured JSON objects. Perfect for generating plans, specs, or any predictable data format.",
      highlights: ["Type-safe output", "Schema validation", "Copy & download"],
      color: "#f59e0b",
      gradient: "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(124, 58, 237, 0.15))",
    },
    {
      id: "embeddings",
      icon: "🔍",
      title: "Embeddings",
      subtitle: "Semantic search & vectors",
      description: "Convert text to vectors for semantic search, similarity comparison, and visualization. Build searchable libraries.",
      highlights: ["Semantic search", "Similarity matrix", "Vector visualization"],
      color: "#10b981",
      gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(34, 211, 238, 0.15))",
    },
    {
      id: "transcription",
      icon: "🎙️",
      title: "Transcription",
      subtitle: "Audio to text",
      description: "Upload audio files or record with your microphone. Get accurate transcriptions powered by Whisper.",
      highlights: ["File upload", "Live recording", "High accuracy"],
      color: "#ef4444",
      gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(124, 58, 237, 0.15))",
    },
  ];

  const handleCardClick = (sectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(sectionId);
    }
  };

  return (
    <Panel
      title="User Guide"
      caption="Explore all features in seconds"
      actionSlot={<span className={styles.pill}>Interactive</span>}
    >
      <div className={styles.guideIntro}>
        <p className={styles.guideIntroText}>
          Solo-Start offers 5 powerful AI features. Click any card below to jump to that section and start using it.
        </p>
      </div>
      
      <div className={styles.featuresGrid}>
        {features.map((feature) => (
          <div
            key={feature.id}
            className={`${styles.featureCard} ${hoveredCard === feature.id ? styles.featureCardHovered : ""}`}
            onMouseEnter={() => setHoveredCard(feature.id)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => handleCardClick(feature.id)}
            data-feature-color={feature.color}
            style={{
              '--feature-color': feature.color,
              '--feature-gradient': feature.gradient,
            } as React.CSSProperties & { '--feature-color': string; '--feature-gradient': string }}
          >
            <div className={styles.featureIcon}>{feature.icon}</div>
            <div className={styles.featureContent}>
              <div className={styles.featureHeader}>
                <h4 className={styles.featureTitle}>{feature.title}</h4>
                <span className={styles.featureSubtitle}>{feature.subtitle}</span>
              </div>
              <p className={styles.featureDescription}>{feature.description}</p>
              <div className={styles.featureHighlights}>
                {feature.highlights.map((highlight, idx) => (
                  <span key={idx} className={styles.featureBadge}>
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
            <div className={styles.featureArrow}>→</div>
          </div>
        ))}
      </div>

      <div className={styles.quickStartSection}>
        <h4 className={styles.quickStartTitle}>Quick Start</h4>
        <div className={styles.quickStartSteps}>
          <div className={styles.quickStartStep}>
            <div className={styles.stepNumber}>1</div>
            <div className={styles.stepContent}>
              <strong>Pick a model</strong> from the sidebar. Choose text models for chat, or vision models for image analysis.
            </div>
          </div>
          <div className={styles.quickStartStep}>
            <div className={styles.stepNumber}>2</div>
            <div className={styles.stepContent}>
              <strong>Select a feature</strong> from the navigation. Each feature is optimized for specific use cases.
            </div>
          </div>
          <div className={styles.quickStartStep}>
            <div className={styles.stepNumber}>3</div>
            <div className={styles.stepContent}>
              <strong>Start creating!</strong> All features work locally in your browser—no API keys needed.
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

