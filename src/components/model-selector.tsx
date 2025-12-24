"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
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
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; right: number; width: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const availablePresets = MODEL_PRESETS.filter((p) =>
    activeSection === "vision" ? p.kind === "vision" : p.kind === "webllm"
  );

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
        width: `${Math.max(dropdownPosition.width, 220)}px`,
        maxWidth: "300px",
        transform: "translateY(calc(-100% - 8px))",
        marginBottom: "8px",
      }}
    >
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
        className={styles.modelSelectorButton}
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

