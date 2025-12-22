"use client";

import React from "react";
import { AuthStatus } from "../auth-status";
import { ModelPreset } from "@/lib/ai/models";
import styles from "../../app/page.module.css";

interface HeroProps {
  selectedPreset: ModelPreset;
  modelLoading: boolean;
  modelProgress: number;
  systemInput: string;
  onSystemInputChange: (value: string) => void;
  onApplySystemPrompt: () => void;
  onResetSystemPrompt: () => void;
  appliedSystemPrompt: string;
  isFeatureDisabled: boolean;
}

export function Hero({
  selectedPreset,
  modelLoading,
  modelProgress,
  systemInput,
  onSystemInputChange,
  onApplySystemPrompt,
  onResetSystemPrompt,
  appliedSystemPrompt,
  isFeatureDisabled,
}: HeroProps) {
  return (
    <div className={styles.hero}>
      <div>
        <p className={styles.heroKicker}>Transformers.js • Local-first</p>
        <h2 className={styles.heroTitle}>Solo-Start Control Deck</h2>
        <p className={styles.heroSubtitle}>
          A futuristic workspace for chat, planning, embeddings, and transcription with zero
          cloud keys.
        </p>
        <AuthStatus />
        {isFeatureDisabled && (
          <div style={{ 
            marginTop: '12px', 
            padding: '12px 16px', 
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '8px',
            color: 'var(--text-primary)'
          }}>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>
              ⚠️ You&apos;ve reached the limit of 3 queries. Please <a href="/login" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>login</a> to continue using all features.
            </p>
          </div>
        )}
        <div className={styles.heroBadges}>
          <span className={styles.pill}>{selectedPreset.label}</span>
          {modelLoading && (
            <span className={styles.badgeMuted}>
              Downloading… {Math.round(modelProgress)}%
            </span>
          )}
        </div>
      </div>
      <div className={styles.heroSystem}>
        <p className={styles.label}>Active system prompt</p>
        <textarea
          className={styles.systemInput}
          value={systemInput}
          onChange={(e) => onSystemInputChange(e.target.value)}
        />
        <div className={styles.systemActions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={onApplySystemPrompt}
          >
            Apply prompt
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onResetSystemPrompt}
          >
            Reset to preset
          </button>
          <span className={styles.statusText}>In use: {appliedSystemPrompt.length} chars</span>
        </div>
      </div>
    </div>
  );
}

