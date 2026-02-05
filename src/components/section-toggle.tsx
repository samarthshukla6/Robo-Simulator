"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "../app/page.module.css";

const navSections = [
  { id: "chat", label: "Chat (text)", icon: "💬" },
  { id: "vision", label: "Vision", icon: "👁️" },
  { id: "structured", label: "Structured JSON", icon: "📋" },
  { id: "embeddings", label: "Embeddings", icon: "🔍" },
  { id: "finetune", label: "Fine-tune", icon: "⚡" },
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
      className={styles.sectionToggleDropdown}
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
          className={`${styles.sectionToggleOption} ${
            activeSection === section.id ? styles.sectionToggleOptionActive : ""
          }`}
          onClick={() => {
            onSectionChange(section.id === "chat" ? "home" : section.id);
            setIsOpen(false);
          }}
        >
          <span className={styles.sectionToggleOptionIcon}>{section.icon}</span>
          <span className={styles.sectionToggleOptionLabel}>{section.label}</span>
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
    <div className={styles.sectionToggle}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.sectionToggleButton}
        onClick={handleToggle}
        title="Switch section"
      >
        <span className={styles.sectionToggleIcon}>{currentSection.icon}</span>
        <span className={styles.sectionToggleLabel}>{currentSection.label}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${styles.sectionToggleArrow} ${isOpen ? styles.sectionToggleArrowOpen : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {typeof window !== "undefined" && createPortal(dropdownContent, document.body)}
    </div>
  );
}

