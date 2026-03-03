"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@auth0/nextjs-auth0/client";
import { useProfile } from "@/hooks/useProfile";
import { removeSigningUpFlag } from "@/lib/utils/storage";
import { ThemeToggle } from "@/studio/_components/common/theme-toggle";
import { ProfileModal } from "@/studio/_components/profile/profile-modal";
import {
  ChatIcon,
  VisionIcon,
  StructuredIcon,
  EmbeddingsIcon,
  FinetuneIcon,
} from "@/studio/_components/common/icons";

const APP_SECTIONS = [
  { id: "home", label: "Chat (text)", path: "/", Icon: ChatIcon },
  { id: "vision", label: "Vision", path: "/vision", Icon: VisionIcon },
  { id: "structured", label: "Structured JSON", path: "/structured", Icon: StructuredIcon },
  { id: "embeddings", label: "Embeddings", path: "/embeddings", Icon: EmbeddingsIcon },
  { id: "finetune", label: "Fine-tune", path: "/finetune", Icon: FinetuneIcon },
] as const;

const EXPLORE_LINKS = [
  { label: "Solo Hub", href: "https://hub.getsolo.tech/" },
  { label: "Solo Gym", href: "https://gym.getsolo.tech/" },
  { label: "Pricing", href: "https://hub.getsolo.tech/pricing" },
  { label: "Code", href: "https://github.com/GetSoloTech" },
];

interface SidebarProps {
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  onExpandedChange?: (expanded: boolean) => void;
}

function getInitials(name: string | undefined | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function getPlanLabel(profile: { memberships?: Array<{ organization?: { orgSubscription?: { subscription?: { title?: string } } } }> } | null): string {
  return profile?.memberships?.[0]?.organization?.orgSubscription?.subscription?.title ?? "Free plan";
}

export function Sidebar({ theme, onThemeChange, onExpandedChange }: SidebarProps) {
  const pathname = usePathname();
  const activeSection = pathname === "/" ? "home" : pathname.slice(1).split("/")[0] || "home";
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const { user, isLoading } = useUser();
  const isAuthenticated = !!user;
  const { profile, fetchProfile } = useProfile();

  const setExpanded = useCallback(
    (value: boolean) => {
      setIsExpanded(value);
      onExpandedChange?.(value);
    },
    [onExpandedChange]
  );

  useEffect(() => {
    if (isAuthenticated && !profile) fetchProfile();
  }, [isAuthenticated, profile, fetchProfile]);

  useEffect(() => {
    setImageError(false);
  }, [user?.picture]);

  const activeIndex = APP_SECTIONS.findIndex((s) => s.id === activeSection);
  const btn = "w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-white/15 dark:hover:bg-black/15 transition-colors";

  return (
    <>
      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} theme={theme} />
      <aside
        className={`fixed left-4 top-1/2 -translate-y-1/2 z-50 overflow-visible flex flex-col bg-white/20 dark:bg-black/20 backdrop-blur-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-xl transition-[width] duration-200 ease-out ${
          isExpanded ? "w-[260px] rounded-2xl py-4 px-3" : "w-[72px] rounded-2xl py-4 px-2"
        }`}
      >
        {/* Toggle: collapsed = centered >> ; expanded = logo + << on right */}
        <div className="flex items-center justify-center flex-shrink-0 mb-3 min-h-9">
          {isExpanded ? (
            <>
              <Link href="/" className="flex-1 flex justify-center min-w-0" onClick={() => setExpanded(false)}>
                <Image
                  src={theme === "light" ? "/header_logo_light.png" : "/header_logo.png"}
                  alt="Solo Studio"
                  width={120}
                  height={28}
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <button type="button" onClick={() => setExpanded(false)} className={`flex-shrink-0 ${btn}`} aria-label="Collapse sidebar">
                &lt;&lt;
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setExpanded(true)} className={btn} aria-label="Expand sidebar">
              &gt;&gt;
            </button>
          )}
        </div>

        <nav className="flex flex-col gap-0.5 flex-1 min-h-0 relative">
          <div
            className="absolute left-1 right-1 h-12 rounded-xl bg-gradient-to-b from-violet-400 to-purple-500 dark:from-violet-500 dark:to-purple-600 opacity-25 blur-xl pointer-events-none -z-10 transition-all duration-200"
            style={{ top: `${activeIndex * 48}px` }}
          />
          {APP_SECTIONS.map(({ id, label, path, Icon }) => {
            const isActive = activeSection === id;
            return (
              <div key={id} className="relative group">
                <Link
                  href={path}
                  className={`flex items-center gap-3 w-full h-12 py-0 px-2 rounded-xl transition-colors ${
                    isActive
                      ? "text-violet-600 dark:text-violet-400 bg-white/25 dark:bg-black/25"
                      : "text-gray-600 dark:text-gray-300 hover:bg-white/15 dark:hover:bg-black/15"
                  }`}
                >
                  <span className={`flex items-center justify-center flex-shrink-0 w-12 h-12 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-125"}`}>
                    <Icon
                      size={24}
                      className={isActive ? "text-violet-600 dark:text-violet-400" : "text-gray-600 dark:text-gray-300 group-hover:text-violet-500 dark:group-hover:text-violet-400"}
                    />
                  </span>
                  {isExpanded && <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{label}</span>}
                </Link>
                {!isExpanded && (
                  <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 shadow-lg border border-gray-700/50 dark:border-gray-300/50 pointer-events-none z-[200] opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap">
                    {label}
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        {isExpanded && (
          <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-3 mt-2 flex-shrink-0">
            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider px-2 mb-2">Explore Solo</p>
            {EXPLORE_LINKS.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-2 px-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-white/15 dark:hover:bg-black/15 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        )}

        <div className="flex-shrink-0 mt-3 pt-3 border-t border-gray-200/50 dark:border-gray-700/50 flex justify-center">
          <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
        </div>

        <div className="flex-shrink-0 mt-3 pt-3 border-t border-gray-200/50 dark:border-gray-700/50">
          {isLoading ? (
            <div className="text-xs text-gray-500 dark:text-gray-400 py-2 text-center">Loading...</div>
          ) : isAuthenticated && user ? (
            <div className={`flex items-center gap-2 ${isExpanded ? "flex-row" : "flex-col"}`}>
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="flex items-center gap-3 py-2 px-2 rounded-xl hover:bg-white/15 dark:hover:bg-black/15 transition-colors min-w-0 flex-1"
                title="View profile"
                aria-label="View profile"
              >
                <span
                  className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold overflow-hidden ${
                    user.picture && !imageError ? "" : "bg-gradient-to-br from-violet-500 to-purple-600 text-white"
                  }`}
                >
                  {user.picture && !imageError ? (
                    <Image src={user.picture} alt={user.name || "User"} width={36} height={36} className="w-full h-full object-cover" onError={() => setImageError(true)} />
                  ) : (
                    getInitials(profile?.name || user.name || user.email)
                  )}
                </span>
                {isExpanded && (
                  <div className="min-w-0 text-left">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{profile?.name || user.name || "Account"}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{getPlanLabel(profile)}</p>
                  </div>
                )}
              </button>
              {isExpanded && (
                <a
                  href="/auth/logout"
                  className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-white/15 dark:hover:bg-black/15 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" />
                    <polyline points="16 17 21 12 16 7" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="21" y1="12" x2="9" y2="12" strokeLinecap="round" />
                  </svg>
                </a>
              )}
            </div>
          ) : isExpanded ? (
            <div className="flex gap-2">
              <a href="/auth/login" onClick={() => removeSigningUpFlag()} className="flex-1 py-2 px-3 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-white/15 dark:hover:bg-black/15 transition-colors text-center">
                Log in
              </a>
              <a
                href="/auth/login?screen_hint=signup"
                onClick={() => { try { sessionStorage.setItem("is_signing_up", "true"); } catch {} }}
                className="flex-1 py-2 px-3 rounded-lg text-sm font-medium bg-violet-600 text-white hover:bg-violet-500 transition-colors text-center"
              >
                Sign up
              </a>
            </div>
          ) : (
            <a
              href="/auth/login"
              onClick={() => removeSigningUpFlag()}
              className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-dashed border-gray-400 dark:border-gray-500 text-gray-500 dark:text-gray-400 hover:border-violet-500 hover:text-violet-500 dark:hover:text-violet-400 transition-colors mx-auto"
              aria-label="Log in"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M20 21a8 8 0 0 0-16 0" />
              </svg>
            </a>
          )}
        </div>
      </aside>
    </>
  );
}
