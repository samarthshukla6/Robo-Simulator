"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { MODEL_PRESETS } from "@/lib/ai/models";
import type { ModelPreset } from "@/lib/ai/models";
import styles from "../app/page.module.css";

interface ModelSelectorProps {
  modelId: string;
  onModelChange: (modelId: string) => void;
  activeSection: string;
  disabled?: boolean;
}

function getGroupLabel(preset: ModelPreset, isVision: boolean): string {
  const id = preset.id;
  if (isVision) {
    if (id.startsWith("smolvlm2")) return "SmolVLM2 500M";
    if (id.startsWith("smolvlm")) return "SmolVLM 256M";
    return "Vision";
  }
  if (id.startsWith("llama32")) return "Llama 3.2";
  if (id.startsWith("qwen25")) return "Qwen2.5";
  if (id.startsWith("gemma")) return "Gemma";
  return "Models";
}

export function ModelSelector({ modelId, onModelChange, activeSection, disabled }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; right: number; width: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isVision = activeSection === "vision";
  const availablePresets = MODEL_PRESETS.filter((p) =>
    isVision ? p.kind === "vision" : p.kind === "webllm"
  );

  const groupedPresets = useMemo(() => {
    const groups = new Map<string, ModelPreset[]>();
    for (const preset of availablePresets) {
      const label = getGroupLabel(preset, isVision);
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label)!.push(preset);
    }
    return Array.from(groups.entries()).map(([label, models]) => ({ label, models }));
  }, [availablePresets, isVision]);

  const currentPreset = availablePresets.find((p) => p.id === modelId) || availablePresets[0];

  // Update position on scroll and resize when dropdown is open
  useEffect(() => {
    if (isOpen && buttonRef.current && dropdownPosition) {
      const updatePosition = () => {
        if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          setDropdownPosition({
            top: rect.top,
            right: window.innerWidth - rect.right,
            width: rect.width,
          });
        }
      };

      // Update on scroll and resize
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen, dropdownPosition]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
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

  const dropdownContent = isOpen && dropdownPosition ? (
    <div
      ref={dropdownRef}
      className={styles.modelSelectorDropdown}
      style={{
        position: "fixed",
        top: `${dropdownPosition.top}px`,
        right: `${dropdownPosition.right}px`,
        bottom: "auto",
        left: "auto",
        width: `${Math.max(dropdownPosition.width, 260)}px`,
        maxWidth: "320px",
        transform: "translateY(calc(-100% - 8px))",
        marginBottom: "8px",
      }}
    >
      {groupedPresets.map(({ label: groupLabel, models }) => (
        <div key={groupLabel} className={styles.modelSelectorGroup}>
          <div className={styles.modelSelectorGroupLabel}>{groupLabel}</div>
          {models.map((preset) => (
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
      ))}
    </div>
  ) : null;

  const handleToggle = () => {
    if (!disabled) {
      const newIsOpen = !isOpen;
      if (newIsOpen && buttonRef.current) {
        // Calculate position immediately when opening
        const rect = buttonRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.top,
          right: window.innerWidth - rect.right,
          width: rect.width,
        });
      } else {
        setDropdownPosition(null);
      }
      setIsOpen(newIsOpen);
    }
  };

  return (
    <div className={styles.modelSelector}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.modelSelectorButton} ${isOpen ? styles.modelSelectorButtonOpen : ""}`}
        onClick={handleToggle}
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
      {typeof window !== "undefined" && createPortal(dropdownContent, document.body)}
    </div>
  );
}

