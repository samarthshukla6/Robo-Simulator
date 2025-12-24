"use client";

import React, { useState, useRef, useEffect } from "react";
import { MODEL_PRESETS } from "@/lib/ai/models";
import styles from "../app/page.module.css";

interface ModelSelectorProps {
  modelId: string;
  onModelChange: (modelId: string) => void;
  activeSection: string;
  disabled?: boolean;
}

export function ModelSelector({ modelId, onModelChange, activeSection, disabled }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const availablePresets = MODEL_PRESETS.filter((p) =>
    activeSection === "vision" ? p.kind === "vision" : p.kind === "webllm"
  );

  const currentPreset = availablePresets.find((p) => p.id === modelId) || availablePresets[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={styles.modelSelector} ref={dropdownRef}>
      <button
        type="button"
        className={styles.modelSelectorButton}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        title="Select model"
      >
        <span className={styles.modelSelectorLabel}>{currentPreset?.label || "Select model"}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${styles.modelSelectorArrow} ${isOpen ? styles.modelSelectorArrowOpen : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {isOpen && (
        <div className={styles.modelSelectorDropdown}>
          {availablePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`${styles.modelSelectorOption} ${
                modelId === preset.id ? styles.modelSelectorOptionActive : ""
              }`}
              onClick={() => {
                onModelChange(preset.id);
                setIsOpen(false);
              }}
            >
              <span className={styles.modelSelectorOptionLabel}>{preset.label}</span>
              {preset.id.includes("general") && <span className={styles.modelSelectorStar}>⭐</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

