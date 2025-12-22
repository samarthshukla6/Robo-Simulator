'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import styles from './auth-status.module.css';

function getInitials(name: string | undefined | null): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

export function AuthStatus() {
  const { user, error, isLoading } = useUser();
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(new Set());

  const handleImageError = (imageUrl: string) => {
    setFailedImageUrls((prev) => new Set(prev).add(imageUrl));
  };

  if (isLoading) {
    return (
      <div className={styles.authBar}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.authBar}>
        <div className={styles.error}>Auth error</div>
      </div>
    );
  }

  if (user) {
    const displayName = user.name || user.nickname || user.email || 'User';
    const email = user.email || '';
    const profilePicture = user.picture;

    return (
      <div className={styles.authBar}>
        <div className={styles.userRow}>
          <div className={styles.avatar}>
            {profilePicture && !failedImageUrls.has(profilePicture) ? (
              <Image
                key={profilePicture}
                src={profilePicture}
                alt={displayName}
                width={28}
                height={28}
                className={styles.avatarImage}
                onError={() => handleImageError(profilePicture)}
              />
            ) : (
              <span className={styles.avatarInitials}>{getInitials(displayName)}</span>
            )}
          </div>
          <span className={styles.userEmail}>{email || displayName}</span>
          <Link href="/api/auth/logout" className={styles.signOutLink} title="Sign out">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" />
              <polyline points="16 17 21 12 16 7" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="21" y1="12" x2="9" y2="12" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.authBar}>
      <div className={styles.authButtons}>
        <Link href="/login" className={styles.authButton}>Login</Link>
        <Link href="/register" className={styles.authButtonPrimary}>Sign Up</Link>
      </div>
    </div>
  );
}

