'use client';

import { useUser } from '@auth0/nextjs-auth0/client';
import Image from 'next/image';
import styles from './user-nav.module.css';

export function UserNav() {
  const { user, isLoading } = useUser();

  if (isLoading || !user) {
    return null;
  }

  const displayName =
    user?.name ?? user?.nickname ?? user?.email ?? 'Solo user';
  const avatarSeed = user?.email ?? user?.sub ?? displayName;
  const avatarSrc = user?.picture ?? `https://avatar.vercel.sh/${avatarSeed}`;

  const handleSignOut = () => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '/';
    window.location.href = `/api/auth/logout?returnTo=${encodeURIComponent(origin)}`;
  };

  return (
    <div className={styles.userNav}>
      <div className={styles.userInfo}>
        <Image
          src={avatarSrc}
          alt={displayName}
          width={32}
          height={32}
          className={styles.avatar}
        />
        <div className={styles.userDetails}>
          <span className={styles.userName}>{displayName}</span>
          {user?.email && (
            <span className={styles.userEmail}>{user.email}</span>
          )}
        </div>
      </div>
      <button
        type="button"
        className={styles.signOutButton}
        onClick={handleSignOut}
      >
        Sign out
      </button>
    </div>
  );
}

