"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { MODEL_PRESETS } from "@/lib/ai/models";
import type { ModelPreset } from "@/lib/ai/models";

const modelSelectorCls = "relative";
const modelSelectorButtonCls =
  "font-aspekta flex items-center gap-2 py-2 px-2.5 min-h-9 rounded-md border border-border bg-[rgba(16,24,40,0.95)] text-text-primary text-13 cursor-pointer transition-all duration-200 ease w-full min-w-0 " +
  "[.theme-light_&]:bg-[rgba(255,255,255,0.95)] " +
  "hover:enabled:border-[rgba(124,58,237,0.4)] hover:enabled:bg-[rgba(16,24,40,0.98)] [.theme-light_&]:hover:enabled:bg-[rgba(255,255,255,0.98)] " +
  "focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";
const modelSelectorButtonOpenCls =
  "border-accent shadow-[0_0_0_3px_rgba(124,58,237,0.1)] [.theme-light_&]:shadow-[0_0_0_3px_rgba(107,33,168,0.12)]";
const modelSelectorLabelCls =
  "font-medium flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-left";
const modelSelectorArrowCls =
  "w-2.5 h-2.5 transition-[transform_0.2s_ease] shrink-0 opacity-80";
const modelSelectorArrowOpenCls = "rotate-180";
const modelSelectorDropdownCls =
  "font-aspekta absolute bottom-full right-0 mb-2 min-w-[260px] max-w-[320px] max-h-[320px] overflow-y-auto rounded-md border border-border bg-[rgba(16,24,40,0.98)] shadow-[0_4px_20px_rgba(0,0,0,0.25)] z-10000 [.theme-light_&]:bg-[rgba(255,255,255,0.98)] [.theme-light_&]:shadow-[0_4px_20px_rgba(15,23,42,0.12)]";
const modelSelectorGroupCls = "py-1.5 pb-0.5 [&:first-child]:pt-2";
const modelSelectorGroupLabelCls =
  "py-1 px-3 pb-1.5 text-11 font-semibold uppercase tracking-[0.06em] text-text-secondary";
const modelSelectorOptionCls =
  "flex items-center justify-between w-full py-2 px-3 border-0 bg-transparent text-text-primary text-13 font-medium text-left cursor-pointer transition-all duration-150 ease hover:bg-panel-strong [.theme-light_&]:hover:bg-[rgba(15,23,42,0.06)]";
const modelSelectorOptionActiveCls =
  "bg-[linear-gradient(120deg,rgba(124,58,237,0.12),rgba(34,211,238,0.08))] text-accent font-semibold [.theme-light_&]:bg-[linear-gradient(120deg,rgba(107,33,168,0.1),rgba(8,145,178,0.06))] [.theme-light_&]:text-accent";
const modelSelectorOptionLabelCls =
  "flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap";
const modelSelectorStarCls = "text-12 ml-2";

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
      className={modelSelectorDropdownCls}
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
        <div key={groupLabel} className={modelSelectorGroupCls}>
          <div className={modelSelectorGroupLabelCls}>{groupLabel}</div>
          {models.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`${modelSelectorOptionCls} ${
                modelId === preset.id ? modelSelectorOptionActiveCls : ""
              }`}
              onClick={() => {
                onModelChange(preset.id);
                setIsOpen(false);
              }}
            >
              <span className={modelSelectorOptionLabelCls}>{preset.label}</span>
              {preset.id.includes("general") && <span className={modelSelectorStarCls}>⭐</span>}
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
    <div className={modelSelectorCls}>
      <button
        ref={buttonRef}
        type="button"
        className={`${modelSelectorButtonCls} ${isOpen ? modelSelectorButtonOpenCls : ""}`}
        onClick={handleToggle}
        disabled={disabled}
        title="Select model"
      >
        <span className={modelSelectorLabelCls}>{currentPreset?.label || "Select model"}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${modelSelectorArrowCls} ${isOpen ? modelSelectorArrowOpenCls : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {typeof window !== "undefined" && createPortal(dropdownContent, document.body)}
    </div>
  );
}

