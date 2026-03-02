"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useProfile } from "@/hooks/useProfile";
import styles from "./profile-modal.module.css";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: "light" | "dark";
}

export function ProfileModal({ isOpen, onClose, theme = "dark" }: ProfileModalProps) {
  const { profile, loading, error, fetchProfile } = useProfile();
  const modalRef = useRef<HTMLDivElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 200);
  }, [onClose]);

  // Fetch profile when modal opens (skip if already have error to avoid retry loop)
  useEffect(() => {
    if (isOpen && !profile && !loading && !error) {
      fetchProfile();
    }
  }, [isOpen, profile, loading, error, fetchProfile]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    setIsClosing(false);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleClose]);

  // Handle click outside to close
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen || !mounted) return null;
  
  // Ensure document.body exists before rendering portal
  if (typeof document === "undefined" || !document.body) return null;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return {
          bg: "rgba(103, 205, 128, 0.15)",
          text: "var(--success)",
          border: "rgba(103, 205, 128, 0.3)",
          glow: "rgba(103, 205, 128, 0.2)",
        };
      case "PENDING_ACTIVATION":
        return {
          bg: "rgba(251, 191, 36, 0.15)",
          text: "#fbbf24",
          border: "rgba(251, 191, 36, 0.3)",
          glow: "rgba(251, 191, 36, 0.2)",
        };
      default:
        return {
          bg: "rgba(251, 191, 36, 0.15)",
          text: "#fbbf24",
          border: "rgba(251, 191, 36, 0.3)",
          glow: "rgba(251, 191, 36, 0.2)",
        };
    }
  };

  const modalContent = (
    <div
      className={`${styles.overlay} ${isClosing ? styles.overlayClosing : styles.overlayOpen} ${theme === "light" ? styles.light : styles.dark}`}
      onClick={handleOverlayClick}
    >
      <div
        ref={modalRef}
        className={`${styles.modalContainer} ${isClosing ? styles.modalContainerClosing : styles.modalContainerOpen}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button - Floating */}
        <button
          onClick={handleClose}
          className={styles.closeButton}
          aria-label="Close profile modal"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Hero Section */}
        {!loading && !error && profile && (
          <div className={styles.heroSection}>
            {/* Animated Background Blobs */}
            <div className={styles.heroBackground} />
            <div className={styles.heroContent}>
              <div className={styles.heroInner}>
                {/* Avatar */}
                <div className={styles.avatarContainer}>
                  <div className={styles.avatar}>
                    {getInitials(profile.name)}
                  </div>
                  <div className={styles.avatarGlow} />
                </div>

                {/* User Info */}
                <div className={styles.userInfo}>
                  <h2 className={styles.userName}>
                    {profile.name}
                  </h2>
                  <p className={styles.userEmail}>
                    {profile.email}
                  </p>
                  <div className={styles.badgesContainer}>
                    <span
          style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.5rem 1rem",
                        borderRadius: "9999px",
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        border: `1px solid ${getStatusColor(profile.status).border}`,
                        background: getStatusColor(profile.status).bg,
                        color: getStatusColor(profile.status).text,
                        boxShadow: `0 4px 12px ${getStatusColor(profile.status).glow}`,
                        backdropFilter: "blur(4px)",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <div
                        style={{
                          width: "0.5rem",
                          height: "0.5rem",
                          borderRadius: "50%",
                          background: getStatusColor(profile.status).text,
                          animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                        }}
                      />
                      {profile.status.replace("_", " ")}
                    </span>
                    {profile.emailVerified && (
                      <span
              style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.5rem 1rem",
                          borderRadius: "9999px",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          border: "1px solid rgba(61, 156, 196, 0.3)",
                          background: "rgba(61, 156, 196, 0.15)",
                          color: "var(--accent-2)",
                          backdropFilter: "blur(4px)",
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
              </svg>
                        Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Content */}
        <div className={styles.modalContent}>
          <div className={styles.contentInner}>
            <div className={styles.contentSpacing}>
          {loading && (
                <div className={styles.loadingContainer}>
                  <div className={styles.loadingInner}>
                    <div className={styles.spinner} />
                    <p className={styles.loadingText}>
                      Loading your profile...
                    </p>
              </div>
            </div>
          )}

          {error && (
                <div className={styles.errorContainer}>
                  <div className={styles.errorIcon}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <p className={styles.errorMessage}>
                    {error}
                  </p>
              <button
                onClick={fetchProfile}
                    className={styles.retryButton}
                  >
                    Try Again
              </button>
            </div>
          )}

          {!loading && !error && profile && (
            <>
                  {/* Quick Stats Grid */}
                  <div className={styles.statsGrid}>
                    <div className={`${styles.statCard} ${styles.statCard}:nth-child(1)`}>
                      <div className={styles.statValue}>
                        {profile.userName || "—"}
                      </div>
                      <div className={styles.statLabel}>
                        Username
                      </div>
                    </div>

                    <div className={`${styles.statCard} ${styles.statCard}:nth-child(2)`}>
                      <div className={styles.statValue} style={{ color: profile.isOnboarded ? "var(--success)" : "var(--text-secondary)" }}>
                        {profile.isOnboarded ? "✓" : "—"}
                      </div>
                      <div className={styles.statLabel}>
                        Onboarded
                </div>
                    </div>

                    <div className={`${styles.statCard} ${styles.statCard}:nth-child(3)`}>
                      <div className={styles.statValue} style={{ color: profile.emailVerified ? "var(--accent-2)" : "var(--text-secondary)" }}>
                        {profile.emailVerified ? "✓" : "—"}
                      </div>
                      <div className={styles.statLabel}>
                        Email Verified
                      </div>
                    </div>

                    <div className={`${styles.statCard} ${styles.statCard}:nth-child(4)`}>
                      <div className={styles.statValue}>
                        {profile.memberships?.length || 0}
                      </div>
                      <div className={styles.statLabel}>
                        Organizations
                      </div>
                    </div>
                  </div>

                  {/* Last Login */}
                      {profile.lastLogin && (
                    <div className={styles.lastLoginCard}>
                      <div className={styles.lastLoginInner}>
                        <div className={styles.lastLoginIcon}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--accent)" }}>
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                        </div>
                        <div>
                          <div className={styles.lastLoginLabel}>
                            Last Login
                          </div>
                          <div className={styles.lastLoginValue}>
                            {formatDate(profile.lastLogin)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Solo Hub CTA */}
                  <div className={styles.ctaSection}>
                    <div className={styles.ctaBackground} />
                    <div className={styles.ctaContent}>
                      <h3 className={styles.ctaTitle}>
                        Manage Your Profile
                      </h3>
                      <p className={styles.ctaDescription}>
                        Update your profile settings, preferences, and more on Solo Hub
                      </p>
                <a
                  href={process.env.NEXT_PUBLIC_PROFILE_API_BASE_URL || process.env.NEXT_PUBLIC_APP_BASE_URL || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                        className={styles.ctaButton}
                      >
                        <span>Open Solo Hub</span>
                        <svg
                          width="20"
                          height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                          strokeWidth="2.5"
                          style={{ transition: "transform 0.3s ease" }}
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </a>
                    </div>
              </div>

              {/* Organizations Section */}
              {profile.memberships && profile.memberships.length > 0 && (
                    <div className={styles.organizationsSection}>
                      <div className={styles.orgHeader}>
                        <h3 className={styles.orgTitle}>
                          Organizations
                  </h3>
                        <span className={styles.orgCount}>
                          {profile.memberships.length}
                        </span>
                      </div>
                      <div className={styles.orgList}>
                        {profile.memberships.map((membership, index) => (
                      <div
                        key={membership.id}
                            className={styles.orgCard}
                          >
                            {/* Gradient Accent Line */}
                            <div
                              className={styles.orgAccentLine}
                        style={{
                                background: `linear-gradient(90deg, var(--accent) ${(index % 3) * 33}%, var(--accent-2) ${((index % 3) + 1) * 33}%, transparent)`,
                              }}
                            />

                            <div className={styles.orgCardContent}>
                              {/* Header */}
                              <div className={styles.orgHeaderSection}>
                                <div className={styles.orgInfo}>
                                  <div className={styles.orgInfoInner}>
                                    <div
                                      className={styles.orgAvatar}
                                      style={{
                                        background:
                                          membership.organization.kind === "PERSONAL"
                                            ? "linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(124, 58, 237, 0.2))"
                                            : "linear-gradient(135deg, rgba(34, 211, 238, 0.3), rgba(14, 165, 233, 0.2))",
                                      }}
                                    >
                                      {membership.organization.name.charAt(0).toUpperCase()}
                                    </div>
                            <div>
                                      <h4 className={styles.orgName}>
                                {membership.organization.name}
                              </h4>
                              {membership.organization.fullName !== membership.organization.name && (
                                        <p className={styles.orgFullName}>
                                  {membership.organization.fullName}
                                </p>
                              )}
                            </div>
                                  </div>
                                </div>
                                <div className={styles.orgBadges}>
                              <span
                                    className={styles.orgBadge}
                                style={
                                  membership.organization.kind === "PERSONAL"
                                    ? {
                                            background: "rgba(139, 92, 246, 0.15)",
                                            color: "var(--accent-light)",
                                            borderColor: "rgba(139, 92, 246, 0.3)",
                                          }
                                        : {
                                            background: "rgba(34, 211, 238, 0.15)",
                                            color: "var(--accent-2)",
                                            borderColor: "rgba(34, 211, 238, 0.3)",
                                      }
                                }
                              >
                                {membership.organization.kind}
                              </span>
                              <span
                                    className={styles.orgBadge}
                                style={{
                                      background: "rgba(124, 58, 237, 0.15)",
                                      color: "var(--accent)",
                                      borderColor: "rgba(124, 58, 237, 0.3)",
                                }}
                              >
                                {membership.role.name}
                              </span>
                            </div>
                          </div>

                              {/* Details Grid */}
                              <div className={styles.orgDetails}>
                                <div className={styles.orgDetailItem}>
                                  <div className={styles.orgDetailIcon}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--accent)" }}>
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                  </div>
                                  <div>
                                    <div className={styles.orgDetailLabel}>
                                      Joined
                                    </div>
                                    <div className={styles.orgDetailValue}>
                                      {formatDate(membership.joinedAt)}
                                    </div>
                                  </div>
                            </div>

                            {membership.organization.orgSubscription && (
                                  <div className={styles.subscriptionCard}>
                                    <div className={styles.subscriptionInner}>
                                      <div className={styles.subscriptionHeader}>
                                        <div className={styles.subscriptionIcon}>
                                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--accent)" }}>
                                    <path d="M20 7h-4M4 7h4m0 0a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2m-6 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7" />
                                  </svg>
                                        </div>
                                        <span className={styles.subscriptionTitle}>
                                    Subscription
                                  </span>
                                </div>
                                      <div className={styles.subscriptionGrid}>
                                        <div className={styles.subscriptionItem}>
                                          <div className={styles.subscriptionItemLabel}>
                                            Status
                                          </div>
                                    <span
                                            className={styles.subscriptionBadge}
                                      style={
                                        membership.organization.orgSubscription.status === "ACTIVE"
                                          ? {
                                                    background: "rgba(103, 205, 128, 0.15)",
                                                    color: "var(--success)",
                                                    borderColor: "rgba(103, 205, 128, 0.3)",
                                                  }
                                                : {
                                                    background: "rgba(251, 191, 36, 0.15)",
                                                    color: "#fbbf24",
                                                    borderColor: "rgba(251, 191, 36, 0.3)",
                                                  }
                                      }
                                    >
                                      {membership.organization.orgSubscription.status}
                                    </span>
                                  </div>
                                  {membership.organization.orgSubscription.subscription && (
                                    <>
                                            <div className={styles.subscriptionItem}>
                                              <div className={styles.subscriptionItemLabel}>
                                                Plan
                                              </div>
                                              <div className={styles.subscriptionItemValue}>
                                          {membership.organization.orgSubscription.subscription.title}
                                              </div>
                                            </div>
                                            <div className={styles.subscriptionItem}>
                                              <div className={styles.subscriptionItemLabel}>
                                                Pricing
                                      </div>
                                              <div className={styles.subscriptionItemValue}>
                                                {membership.organization.orgSubscription.subscription.prices.monthly?.amount === 0
                                              ? "Free"
                                                  : membership.organization.orgSubscription.subscription.prices.monthly
                                                    ? `$${membership.organization.orgSubscription.subscription.prices.monthly.amount}/mo`
                                                    : membership.organization.orgSubscription.subscription.prices.yearly
                                                      ? `$${membership.organization.orgSubscription.subscription.prices.yearly.amount}/yr`
                                                      : "—"}
                                        </div>
                                        </div>
                                    </>
                                  )}
                                      </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(!profile.memberships || profile.memberships.length === 0) && (
                      <div className={styles.emptyState}>
                        <div className={styles.emptyStateIcon}>
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--accent)" }}>
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                        </div>
                        <p className={styles.emptyStateTitle}>
                          No organizations found
                        </p>
                        <p className={styles.emptyStateDescription}>
                          You haven&apos;t joined any organizations yet
                        </p>
                </div>
              )}
            </>
          )}
              </div>
            </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
