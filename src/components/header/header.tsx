"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { useProfile } from "@/hooks/useProfile";
import { removeSigningUpFlag } from "@/lib/utils/storage";
import { ThemeToggle } from "../theme-toggle";
import { ProfileModal } from "../profile/profile-modal";
import styles from "../../app/page.module.css";

const navSections = [
  { id: "chat", label: "Chat (text)" },
  { id: "vision", label: "Vision" },
  { id: "structured", label: "Structured JSON"},
  { id: "embeddings", label: "Embeddings"},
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
  const { user, isLoading, logout, isAuthenticated, loginWithRedirect } = useAuth0();
  const { profile, fetchProfile } = useProfile();
  const [authRedirecting, setAuthRedirecting] = useState<'login' | 'signup' | null>(null);
  const [sectionsDropdownOpen, setSectionsDropdownOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; right?: number; width: number } | null>(null);
  const sectionsButtonRef = useRef<HTMLButtonElement>(null);
  const sectionsDropdownRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Fetch profile when authenticated
  useEffect(() => {
    if (isAuthenticated && !profile) {
      fetchProfile();
    }
  }, [isAuthenticated, profile, fetchProfile]);

  const getDropdownPosition = useCallback(() => {
    if (!sectionsButtonRef.current) return null;
    const rect = sectionsButtonRef.current.getBoundingClientRect();
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 480;
    return {
      top: rect.bottom + 8,
      left: rect.left,
      right: isMobile ? window.innerWidth - rect.right : undefined,
      width: Math.max(rect.width, 160),
    };
  }, []);

  useEffect(() => {
    if (sectionsDropdownOpen && sectionsButtonRef.current) {
      const updatePos = () => {
        const pos = getDropdownPosition();
        if (pos) setDropdownPosition(pos);
      };
      updatePos();
      const rafId = requestAnimationFrame(updatePos);
      return () => cancelAnimationFrame(rafId);
    }
    setDropdownPosition(null);
  }, [sectionsDropdownOpen, getDropdownPosition]);

  useEffect(() => {
    if (!sectionsDropdownOpen || !dropdownPosition) return;
    const updatePos = () => {
      const pos = getDropdownPosition();
      if (pos) setDropdownPosition(pos);
    };
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [sectionsDropdownOpen, dropdownPosition, getDropdownPosition]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (
        sectionsButtonRef.current?.contains(target) ||
        sectionsDropdownRef.current?.contains(target)
      ) {
        return;
      }
      setSectionsDropdownOpen(false);
    }
    if (sectionsDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside, { passive: true });
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [sectionsDropdownOpen]);

  const lastToggleRef = useRef(0);
  const handleSectionsToggle = () => {
    setSectionsDropdownOpen((prev) => !prev);
  };

  // pointerdown fires immediately on mobile (no 300ms tap delay); preventDefault blocks duplicate click
  const handleSectionsPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    lastToggleRef.current = Date.now();
    handleSectionsToggle();
  };

  const handleSectionsClick = (e: React.MouseEvent) => {
    // Skip if pointerdown already handled (avoids double toggle when both fire)
    if (Date.now() - lastToggleRef.current < 100) {
      e.preventDefault();
      return;
    }
    handleSectionsToggle();
  };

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
            <Image src={theme === "light" ? "/header_logo_light.png" : "/header_logo.png"} alt="Solo Studio" width={140} height={32} className={styles.headerLogoImgDesktop} />
            <Image src="/logo.png" alt="Solo Studio" width={32} height={32} className={styles.headerLogoImgMobile} />
          </button>
          <div className={styles.headerNav}>
            <div className={styles.headerSectionsDropdown}>
              <button
                ref={sectionsButtonRef}
                type="button"
                className={`${styles.headerNavButton} ${sectionsDropdownOpen ? styles.headerNavButtonOpen : ""}`}
                onClick={handleSectionsClick}
                onPointerDown={handleSectionsPointerDown}
                title="Switch section"
                aria-expanded={sectionsDropdownOpen}
                aria-haspopup="listbox"
              >
                <span className={styles.headerNavIcon} aria-hidden>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                </span>
                <span className={styles.headerNavLabel}>Playground</span>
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
              {typeof window !== "undefined" &&
                sectionsDropdownOpen &&
                dropdownPosition &&
                createPortal(
                  <div
                    ref={sectionsDropdownRef}
                    className={styles.headerSectionsDropdownMenu}
                    style={{
                      position: "fixed",
                      top: dropdownPosition.top,
                      left: dropdownPosition.right !== undefined ? "auto" : dropdownPosition.left,
                      right: dropdownPosition.right ?? "auto",
                      minWidth: dropdownPosition.width,
                      zIndex: 99999,
                    }}
                  >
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
                        
                        <span className={styles.headerSectionsDropdownLabel}>{section.label}</span>
                      </button>
                    ))}
                  </div>,
                  document.body
                )}
            </div>
            <button
              type="button"
              className={`${styles.headerFinetuneButton} ${activeSection === "finetune" ? styles.headerFinetuneButtonActive : ""}`}
              onClick={() => onSectionChange("finetune")}
              title="Fine-tune"
            >
              <span className={styles.headerFinetuneIcon} aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="21" x2="4" y2="14" />
                  <line x1="4" y1="10" x2="4" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12" y2="3" />
                  <line x1="20" y1="21" x2="20" y2="16" />
                  <line x1="20" y1="12" x2="20" y2="3" />
                  <line x1="1" y1="14" x2="7" y2="14" />
                  <line x1="9" y1="8" x2="15" y2="8" />
                  <line x1="17" y1="16" x2="23" y2="16" />
                </svg>
              </span>
              <span className={styles.headerFinetuneLabel}>Fine-tune</span>
            </button>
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
              <button
                type="button"
                className={styles.headerLogin}
                style={{ border: "none", cursor: "pointer", background: "none" }}
                onClick={async () => {
                  setAuthRedirecting("login");
                  removeSigningUpFlag();
                  await loginWithRedirect();
                }}
                disabled={authRedirecting !== null}
              >
                {authRedirecting === "login" ? "Redirecting..." : "Log in"}
              </button>
              <button
                type="button"
                className={styles.headerSignUp}
                style={{ border: "none", cursor: "pointer" }}
                onClick={async () => {
                  setAuthRedirecting("signup");
                  try {
                    if (typeof window !== "undefined") {
                      sessionStorage.setItem("is_signing_up", "true");
                    }
                  } catch {
                    // sessionStorage might be disabled
                  }
                  await loginWithRedirect({
                    authorizationParams: {
                      screen_hint: "signup",
                    },
                  });
                }}
                disabled={authRedirecting !== null}
              >
                {authRedirecting === "signup" ? "Redirecting..." : "Sign up"}
              </button>
            </div>
          )}
          <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
        </div>
      </header>
    </>
  );
}

