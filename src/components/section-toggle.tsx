"use client";

import React, { useState, useRef, useEffect } from "react";
import styles from "../app/page.module.css";

const navSections = [
  { id: "guide", label: "User guide", icon: "📖" },
  { id: "chat", label: "Chat (text)", icon: "💬" },
  { id: "vision", label: "Vision", icon: "👁️" },
  { id: "structured", label: "Structured JSON", icon: "📋" },
  { id: "embeddings", label: "Embeddings", icon: "🔍" },
];

interface SectionToggleProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export function SectionToggle({ activeSection, onSectionChange }: SectionToggleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentSection = navSections.find((s) => s.id === activeSection) || navSections[1];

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
    <div className={styles.sectionToggle} ref={dropdownRef}>
      <button
        type="button"
        className={styles.sectionToggleButton}
        onClick={() => setIsOpen(!isOpen)}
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
      {isOpen && (
        <div className={styles.sectionToggleDropdown}>
          {navSections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`${styles.sectionToggleOption} ${
                activeSection === section.id ? styles.sectionToggleOptionActive : ""
              }`}
              onClick={() => {
                onSectionChange(section.id);
                setIsOpen(false);
              }}
            >
              <span className={styles.sectionToggleOptionIcon}>{section.icon}</span>
              <span className={styles.sectionToggleOptionLabel}>{section.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

