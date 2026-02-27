"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { useProfile } from "@/hooks/useProfile";
import { removeSigningUpFlag } from "@/lib/utils/storage";
import { ThemeToggle } from "../theme-toggle";
import { ProfileModal } from "../profile/profile-modal";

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
  onLogoClick: () => void;
}

function getInitials(name: string | undefined | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

const headerCls =
  "font-aspekta sticky top-5 z-100 flex items-center justify-between py-2.5 px-[18px] bg-panel border border-border rounded-16 backdrop-blur-custom mx-auto mb-5 max-w-[1200px] w-[calc(100%-40px)] shadow-custom " +
  "max-md:py-2 max-md:px-3 max-md:w-[calc(100%-20px)] max-md:top-2.5 max-md:flex-nowrap max-md:gap-2 max-md:min-h-0 " +
  "max-[480px]:py-1.5 max-[480px]:px-2.5 max-[480px]:w-[calc(100%-16px)] max-[480px]:top-2 max-[480px]:flex-nowrap max-[480px]:overflow-hidden";
const headerLeftCls =
  "flex items-center gap-3 flex-1 max-md:min-w-0 max-md:gap-2 max-[480px]:overflow-hidden";
const headerLogoCls =
  "flex items-center bg-transparent border-0 cursor-pointer p-0 max-md:min-w-0 max-[480px]:flex-1";
const headerLogoImgDesktopCls =
  "h-8 w-auto object-contain block max-[480px]:hidden";
const headerLogoImgMobileCls =
  "hidden w-7 h-7 rounded-8 object-cover max-[480px]:block max-[480px]:shrink-0";
const headerNavCls =
  "flex items-center gap-2 ml-6 max-md:ml-2 max-md:gap-1 max-md:min-w-0 max-[480px]:ml-1 max-[480px]:shrink-0 max-[480px]:gap-0.5";
const headerNavButtonBase =
  "font-aspekta flex items-center gap-[5px] py-1.5 px-3 rounded-10 border border-border bg-panel-strong text-text-primary text-13 font-medium tracking-[-0.2px] cursor-pointer transition-all duration-200 ease relative whitespace-nowrap shadow-header-btn touch-manipulation " +
  "hover:bg-panel hover:border-accent hover:text-accent hover:shadow-[0_2px_8px_rgba(124,58,237,0.15)] active:scale-[0.98] " +
  "[.theme-light_&]:bg-panel-strong [.theme-light_&]:border-border [.theme-light_&]:text-text-primary [.theme-light_&]:shadow-header-btn " +
  "[.theme-light_&]:hover:border-accent [.theme-light_&]:hover:text-accent " +
  "max-md:py-1 max-md:px-1.5 max-md:min-w-8 max-md:min-h-8 max-md:justify-center max-md:gap-0";
const headerNavButtonOpenCls =
  "bg-[linear-gradient(135deg,rgba(124,58,237,0.12),rgba(34,211,238,0.08))] border-accent text-accent shadow-[0_2px_8px_rgba(124,58,237,0.2)] " +
  "hover:bg-[linear-gradient(135deg,rgba(124,58,237,0.18),rgba(34,211,238,0.12))] " +
  "[.theme-light_&]:bg-[linear-gradient(135deg,rgba(124,58,237,0.1),rgba(34,211,238,0.06))] [.theme-light_&]:border-accent [.theme-light_&]:text-accent";
const headerNavIconCls =
  "hidden text-14 leading-none opacity-90 max-md:flex max-md:items-center max-md:justify-center max-md:text-16 [&_svg]:max-md:w-[18px] [&_svg]:max-md:h-[18px]";
const headerNavLabelCls =
  "font-aspekta font-medium tracking-[-0.2px] max-md:hidden";
const headerNavArrowCls =
  "w-2.5 h-2.5 transition-[transform_0.2s_ease] shrink-0 opacity-90";
const headerNavArrowOpenCls = "rotate-180";
const headerSectionsDropdownCls = "relative";
const headerSectionsDropdownMenuCls =
  "font-aspekta rounded-xl border border-border backdrop-blur-[20px] shadow-dropdown overflow-hidden z-10000 min-w-[200px] " +
  "bg-[rgba(16,24,40,0.95)] [.theme-light_&]:bg-[rgba(255,255,255,0.95)] " +
  "max-md:left-auto max-md:right-0 max-md:min-w-[180px]";
const headerSectionsDropdownOptionBase =
  "font-aspekta flex items-center gap-2.5 w-full py-2.5 px-3.5 border-0 bg-transparent text-text-primary text-13 text-left cursor-pointer transition-all duration-150 ease " +
  "hover:bg-panel";
const headerSectionsDropdownOptionActiveCls =
  "bg-[linear-gradient(120deg,rgba(124,58,237,0.15),rgba(34,211,238,0.1))] text-accent font-medium";
const headerSectionsDropdownLabelCls = "font-aspekta flex-1";
const headerRightCls =
  "flex items-center gap-3 max-md:gap-1.5 max-md:shrink-0 max-[480px]:gap-1";
const headerLoadingCls = "font-aspekta text-text-secondary text-14";
const headerUserCls = "flex items-center gap-2.5 max-md:gap-1.5";
const headerAvatarBase =
  "w-8 h-8 rounded-full overflow-hidden bg-panel-strong flex items-center justify-center transition-all duration-200 ease border-2 border-transparent " +
  "hover:border-accent hover:scale-105 hover:shadow-[0_0_8px_rgba(124,58,237,0.3)] active:scale-[0.98] " +
  "max-md:w-7 max-md:h-7";
const headerAvatarWithInitialsCls =
  "bg-[linear-gradient(135deg,var(--accent)_0%,var(--accent-2)_100%)]";
const avatarImageCls = "w-full h-full object-cover";
const avatarInitialsCls = "text-12 font-semibold text-white";
const headerSignOutCls =
  "flex items-center p-1.5 rounded-md text-text-secondary transition-all duration-200 ease hover:bg-panel-strong hover:text-text-primary " +
  "max-md:p-1 [&_svg]:max-md:w-3.5 [&_svg]:max-md:h-3.5";
const headerAuthCls = "flex items-center gap-2 max-md:gap-1.5 max-[480px]:gap-1";
const headerLoginCls =
  "font-aspekta py-2 px-4 rounded-8 text-text-primary text-14 transition-all duration-200 ease hover:bg-panel-strong " +
  "max-md:py-1.5 max-md:px-3 max-md:text-12 max-[480px]:py-1.5 max-[480px]:px-2.5 max-[480px]:text-11";
const headerSignUpCls =
  "font-aspekta py-2 px-4 rounded-8 bg-accent text-bg text-14 font-medium transition-all duration-200 ease hover:opacity-90 hover:-translate-y-px " +
  "max-md:py-1.5 max-md:px-3 max-md:text-12 max-[480px]:py-1.5 max-[480px]:px-2.5 max-[480px]:text-11";
const headerFinetuneButtonBase =
  "font-aspekta flex items-center gap-[5px] py-1.5 px-3 rounded-10 border border-border bg-panel-strong text-text-primary text-13 font-medium tracking-[-0.2px] cursor-pointer transition-all duration-200 ease relative whitespace-nowrap shadow-header-btn touch-manipulation " +
  "hover:bg-panel hover:border-accent hover:text-accent hover:shadow-[0_2px_8px_rgba(124,58,237,0.15)] active:scale-[0.98] " +
  "[.theme-light_&]:bg-panel-strong [.theme-light_&]:border-border [.theme-light_&]:text-text-primary [.theme-light_&]:shadow-header-btn " +
  "[.theme-light_&]:hover:border-accent [.theme-light_&]:hover:text-accent " +
  "max-md:py-1 max-md:px-1.5 max-md:min-w-8 max-md:min-h-8 max-md:justify-center max-md:gap-0";
const headerFinetuneButtonActiveCls =
  "bg-[linear-gradient(135deg,rgba(124,58,237,0.12),rgba(34,211,238,0.08))] border-accent text-accent shadow-[0_2px_8px_rgba(124,58,237,0.2)] " +
  "hover:bg-[linear-gradient(135deg,rgba(124,58,237,0.18),rgba(34,211,238,0.12))] " +
  "[.theme-light_&]:bg-[linear-gradient(135deg,rgba(124,58,237,0.1),rgba(34,211,238,0.06))] [.theme-light_&]:border-accent [.theme-light_&]:text-accent";
const headerFinetuneIconCls =
  "hidden text-14 leading-none opacity-90 max-md:flex max-md:items-center max-md:justify-center max-md:text-16 [&_svg]:max-md:w-[18px] [&_svg]:max-md:h-[18px]";
const headerFinetuneLabelCls =
  "font-aspekta font-medium tracking-[-0.2px] max-md:hidden";

export function Header({ theme, onThemeChange, activeSection, onSectionChange, onLogoClick }: HeaderProps) {
  const { user, isLoading, logout, isAuthenticated, loginWithRedirect } = useAuth0();
  const { profile, fetchProfile } = useProfile();
  const [authRedirecting, setAuthRedirecting] = useState<'login' | 'signup' | null>(null);
  const [sectionsDropdownOpen, setSectionsDropdownOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; right?: number; width: number } | null>(null);
  const sectionsButtonRef = useRef<HTMLButtonElement>(null);
  const sectionsDropdownRef = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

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

  const handleSectionsPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    lastToggleRef.current = Date.now();
    handleSectionsToggle();
  };

  const handleSectionsClick = (e: React.MouseEvent) => {
    if (Date.now() - lastToggleRef.current < 100) {
      e.preventDefault();
      return;
    }
    handleSectionsToggle();
  };

  useEffect(() => {
    setImageError(false);
  }, [user?.picture]);

  return (
    <>
      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} theme={theme} />
      <header className={headerCls}>
        <div className={headerLeftCls}>
          <button
            type="button"
            className={headerLogoCls}
            onClick={onLogoClick}
            title="Go to home"
            aria-label="Go to home"
          >
            <Image src={theme === "light" ? "/header_logo_light.png" : "/header_logo.png"} alt="Solo Studio" width={140} height={32} className={headerLogoImgDesktopCls} />
            <Image src="/logo.png" alt="Solo Studio" width={32} height={32} className={headerLogoImgMobileCls} />
          </button>
          <div className={headerNavCls}>
            <div className={headerSectionsDropdownCls}>
              <button
                ref={sectionsButtonRef}
                type="button"
                className={`${headerNavButtonBase} ${sectionsDropdownOpen ? headerNavButtonOpenCls : ""}`}
                onClick={handleSectionsClick}
                onPointerDown={handleSectionsPointerDown}
                title="Switch section"
                aria-expanded={sectionsDropdownOpen}
                aria-haspopup="listbox"
              >
                <span className={headerNavIconCls} aria-hidden>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                </span>
                <span className={headerNavLabelCls}>Playground</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`${headerNavArrowCls} ${sectionsDropdownOpen ? headerNavArrowOpenCls : ""}`}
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
                    className={headerSectionsDropdownMenuCls}
                    style={{
                      position: "fixed",
                      top: dropdownPosition.top,
                      left: dropdownPosition.right !== undefined ? "auto" : dropdownPosition.left,
                      right: dropdownPosition.right ?? "auto",
                      minWidth: dropdownPosition.width,
                      zIndex: 10000,
                    }}
                  >
                    {navSections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        className={`${headerSectionsDropdownOptionBase} ${
                          activeSection === section.id ? headerSectionsDropdownOptionActiveCls : ""
                        }`}
                        onClick={() => {
                          onSectionChange(section.id === "chat" ? "home" : section.id);
                          setSectionsDropdownOpen(false);
                        }}
                      >
                        <span className={headerSectionsDropdownLabelCls}>{section.label}</span>
                      </button>
                    ))}
                  </div>,
                  document.body
                )}
            </div>
            <button
              type="button"
              className={`${headerFinetuneButtonBase} ${activeSection === "finetune" ? headerFinetuneButtonActiveCls : ""}`}
              onClick={() => onSectionChange("finetune")}
              title="Fine-tune"
            >
              <span className={headerFinetuneIconCls} aria-hidden>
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
              <span className={headerFinetuneLabelCls}>Fine-tune</span>
            </button>
          </div>
        </div>

        <div className={headerRightCls}>
          {isLoading ? (
            <div className={headerLoadingCls}>Loading...</div>
          ) : user ? (
            <div className={headerUserCls}>
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className={`${headerAvatarBase} ${!user.picture || imageError ? headerAvatarWithInitialsCls : ""}`}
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
                    className={avatarImageCls}
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span className={avatarInitialsCls}>{getInitials(profile?.name || user.name || user.email)}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                className={headerSignOutCls}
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
            <div className={headerAuthCls}>
              <button
                type="button"
                className={headerLoginCls}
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
                className={headerSignUpCls}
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
