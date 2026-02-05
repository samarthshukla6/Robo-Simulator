"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { useProfile } from "@/hooks/useProfile";
import { ThemeToggle } from "../theme-toggle";
import { ProfileModal } from "../profile/profile-modal";
import styles from "../../app/page.module.css";

const navSections = [
  { id: "chat", label: "Chat (text)", icon: "💬" },
  { id: "vision", label: "Vision", icon: "👁️" },
  { id: "structured", label: "Structured JSON", icon: "📋" },
  { id: "embeddings", label: "Embeddings", icon: "🔍" },
  { id: "finetune", label: "Fine-tune", icon: "⚡" },
];

interface HeaderProps {
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

function getInitials(name: string | undefined | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export function Header({ theme, onThemeChange, activeSection, onSectionChange }: HeaderProps) {
  const { user, isLoading, logout, isAuthenticated } = useAuth0();
  const { profile, fetchProfile } = useProfile();
  const [sectionsDropdownOpen, setSectionsDropdownOpen] = useState(false);
  const sectionsDropdownRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Fetch profile when authenticated
  useEffect(() => {
    if (isAuthenticated && !profile) {
      fetchProfile();
    }
  }, [isAuthenticated, profile, fetchProfile]);

  const currentSection = navSections.find((s) => s.id === activeSection) || (activeSection === "home" ? navSections[0] : navSections[0]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sectionsDropdownRef.current && !sectionsDropdownRef.current.contains(event.target as Node)) {
        setSectionsDropdownOpen(false);
      }
    }

    if (sectionsDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [sectionsDropdownOpen]);

  // Reset image error when user changes
  useEffect(() => {
    setImageError(false);
  }, [user?.picture]);

  return (
    <>
      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} theme={theme} />
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.headerLogo}
            onClick={() => onSectionChange("home")}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            title="Go to home"
            aria-label="Go to home"
          >
            <Image src="/logo.png" alt="Solo-Start logo" width={32} height={32} className={styles.logoImage} />
            <span className={styles.headerTitle}>Solo-Start</span>
          </button>
          <div className={styles.headerNav}>
            <button
              type="button"
              className={`${styles.headerFinetuneButton} ${activeSection === "finetune" ? styles.headerFinetuneButtonActive : ""}`}
              onClick={() => onSectionChange("finetune")}
              title="Fine-tune"
            >
              <span className={styles.headerFinetuneIcon}>⚡</span>
              <span className={styles.headerFinetuneLabel}>Fine-tune</span>
            </button>
            <div className={styles.headerSectionsDropdown} ref={sectionsDropdownRef}>
              <button
                type="button"
                className={styles.headerNavButton}
                onClick={() => setSectionsDropdownOpen(!sectionsDropdownOpen)}
                title="Switch section"
              >
                <span className={styles.headerNavIcon}>{currentSection.icon}</span>
                <span className={styles.headerNavLabel}>{currentSection.label}</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`${styles.headerNavArrow} ${sectionsDropdownOpen ? styles.headerNavArrowOpen : ""}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {sectionsDropdownOpen && (
                <div className={styles.headerSectionsDropdownMenu}>
                  {navSections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      className={`${styles.headerSectionsDropdownOption} ${
                        activeSection === section.id ? styles.headerSectionsDropdownOptionActive : ""
                      }`}
                      onClick={() => {
                        onSectionChange(section.id === "chat" ? "home" : section.id);
                        setSectionsDropdownOpen(false);
                      }}
                    >
                      <span className={styles.headerSectionsDropdownIcon}>{section.icon}</span>
                      <span className={styles.headerSectionsDropdownLabel}>{section.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={styles.headerRight}>
          {isLoading ? (
            <div className={styles.headerLoading}>Loading...</div>
          ) : user ? (
            <div className={styles.headerUser}>
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className={`${styles.headerAvatar} ${!user.picture || imageError ? styles.headerAvatarWithInitials : ""}`}
                style={{ border: 'none', cursor: 'pointer', padding: 0 }}
                title="View profile"
                aria-label="View profile"
              >
                {user.picture && !imageError ? (
                  <Image
                    src={user.picture}
                    alt={user.name || "User"}
                    width={28}
                    height={28}
                    className={styles.avatarImage}
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span className={styles.avatarInitials}>{getInitials(profile?.name || user.name || user.email)}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                className={styles.headerSignOut}
                title="Sign out"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" />
                  <polyline points="16 17 21 12 16 7" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="21" y1="12" x2="9" y2="12" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ) : (
            <div className={styles.headerAuth}>
              <Link href="/login" className={styles.headerLogin}>Log in</Link>
              <Link href="/register" className={styles.headerSignUp}>Sign up</Link>
            </div>
          )}
          <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
        </div>
      </header>
    </>
  );
}

