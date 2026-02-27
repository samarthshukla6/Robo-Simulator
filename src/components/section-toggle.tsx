"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const sectionToggleCls = "relative";
const sectionToggleButtonCls =
  "font-aspekta flex items-center gap-1.5 py-1.5 px-2.5 rounded-8 border border-transparent bg-transparent text-text-secondary text-12 cursor-pointer transition-all duration-200 ease hover:bg-panel-strong hover:text-text-primary";
const sectionToggleLabelCls = "font-medium";
const sectionToggleArrowCls = "w-2.5 h-2.5 transition-[transform_0.2s_ease]";
const sectionToggleArrowOpenCls = "rotate-180";
const sectionToggleDropdownCls =
  "font-aspekta absolute bottom-full left-0 mb-2 min-w-[200px] rounded-xl border border-border bg-[rgba(16,24,40,0.95)] backdrop-blur-[20px] shadow-dropdown overflow-hidden z-10000 [.theme-light_&]:bg-[rgba(255,255,255,0.95)] [.theme-light_&]:shadow-[0_8px_24px_rgba(15,23,42,0.15)] max-md:left-auto max-md:right-0";
const sectionToggleOptionCls =
  "font-aspekta flex items-center gap-2.5 w-full py-2.5 px-3.5 border-0 bg-transparent text-text-primary text-13 font-medium text-left cursor-pointer transition-all duration-150 ease hover:bg-white/10 [.theme-light_&]:hover:bg-[rgba(15,23,42,0.08)]";
const sectionToggleOptionActiveCls =
  "bg-[linear-gradient(120deg,rgba(124,58,237,0.15),rgba(34,211,238,0.1))] text-accent font-semibold opacity-100 [.theme-light_&]:bg-[linear-gradient(120deg,rgba(107,33,168,0.12),rgba(8,145,178,0.08))] [.theme-light_&]:text-accent";
const sectionToggleOptionLabelCls = "flex-1";

const navSections = [
  { id: "chat", label: "Chat (text)"},
  { id: "vision", label: "Vision" },
  { id: "structured", label: "Structured JSON"},
  { id: "embeddings", label: "Embeddings"},
];

interface SectionToggleProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export function SectionToggle({ activeSection, onSectionChange }: SectionToggleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentSection = navSections.find((s) => s.id === activeSection) || (activeSection === "home" ? navSections[0] : navSections[1]);

  // Update position on scroll and resize when dropdown is open
  useEffect(() => {
    if (isOpen && buttonRef.current && dropdownPosition) {
      const updatePosition = () => {
        if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          setDropdownPosition({
            top: rect.top,
            left: rect.left,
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
      className={sectionToggleDropdownCls}
      style={{
        position: "fixed",
        top: `${dropdownPosition.top}px`,
        left: `${dropdownPosition.left}px`,
        bottom: "auto",
        width: `${Math.max(dropdownPosition.width, 200)}px`,
        transform: "translateY(calc(-100% - 8px))",
        marginBottom: "8px",
      }}
    >
      {navSections.map((section) => (
        <button
          key={section.id}
          type="button"
          className={`${sectionToggleOptionCls} ${
            activeSection === section.id ? sectionToggleOptionActiveCls : ""
          }`}
          onClick={() => {
            onSectionChange(section.id === "chat" ? "home" : section.id);
            setIsOpen(false);
          }}
        >
          <span className={sectionToggleOptionLabelCls}>{section.label}</span>
        </button>
      ))}
    </div>
  ) : null;

  const handleToggle = () => {
    const newIsOpen = !isOpen;
    if (newIsOpen && buttonRef.current) {
      // Calculate position immediately when opening
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.top,
        left: rect.left,
        width: rect.width,
      });
    } else {
      setDropdownPosition(null);
    }
    setIsOpen(newIsOpen);
  };

  return (
    <div className={sectionToggleCls}>
      <button
        ref={buttonRef}
        type="button"
        className={sectionToggleButtonCls}
        onClick={handleToggle}
        title="Switch section"
      >
        <span className={sectionToggleLabelCls}>{currentSection.label}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${sectionToggleArrowCls} ${isOpen ? sectionToggleArrowOpenCls : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {typeof window !== "undefined" && createPortal(dropdownContent, document.body)}
    </div>
  );
}

