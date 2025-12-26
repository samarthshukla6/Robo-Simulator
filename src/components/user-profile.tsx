"use client";

import React from 'react';
import { useProfile, UserProfile } from '@/hooks/useProfile';
import styles from './user-profile.module.css';

interface UserProfileProps {
  onClose?: () => void;
}

export function UserProfile({ onClose }: UserProfileProps) {
  const { profile, loading, error, fetchProfile } = useProfile();

  React.useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className={styles.profileContainer}>
        <div className={styles.profileLoading}>Loading profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.profileContainer}>
        <div className={styles.profileError}>
          <p>Error loading profile: {error}</p>
          <button onClick={fetchProfile} className={styles.retryButton}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={styles.profileContainer}>
        <div className={styles.profileError}>No profile data available</div>
      </div>
    );
  }

  return (
    <div className={styles.profileContainer}>
      {onClose && (
        <button onClick={onClose} className={styles.closeButton} title="Close">
          ×
        </button>
      )}
      <div className={styles.profileHeader}>
        <h2 className={styles.profileTitle}>User Profile</h2>
      </div>
      
      <div className={styles.profileContent}>
        <div className={styles.profileSection}>
          <h3 className={styles.sectionTitle}>Basic Information</h3>
          <div className={styles.profileField}>
            <span className={styles.fieldLabel}>ID:</span>
            <span className={styles.fieldValue}>{profile.id}</span>
          </div>
          <div className={styles.profileField}>
            <span className={styles.fieldLabel}>Email:</span>
            <span className={styles.fieldValue}>{profile.email}</span>
            {profile.emailVerified && (
              <span className={styles.verifiedBadge}>✓ Verified</span>
            )}
          </div>
          <div className={styles.profileField}>
            <span className={styles.fieldLabel}>Name:</span>
            <span className={styles.fieldValue}>{profile.name || 'N/A'}</span>
          </div>
          <div className={styles.profileField}>
            <span className={styles.fieldLabel}>Username:</span>
            <span className={styles.fieldValue}>{profile.userName || 'N/A'}</span>
          </div>
          <div className={styles.profileField}>
            <span className={styles.fieldLabel}>Status:</span>
            <span className={`${styles.fieldValue} ${styles.statusBadge} ${styles[`status-${profile.status.toLowerCase()}`]}`}>
              {profile.status}
            </span>
          </div>
          <div className={styles.profileField}>
            <span className={styles.fieldLabel}>Onboarded:</span>
            <span className={styles.fieldValue}>
              {profile.isOnboarded ? 'Yes' : 'No'}
            </span>
          </div>
          {profile.lastLogin && (
            <div className={styles.profileField}>
              <span className={styles.fieldLabel}>Last Login:</span>
              <span className={styles.fieldValue}>
                {new Date(profile.lastLogin).toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {profile.userInterests && profile.userInterests.length > 0 && (
          <div className={styles.profileSection}>
            <h3 className={styles.sectionTitle}>Interests</h3>
            <div className={styles.interestsList}>
              {profile.userInterests.map((interest, idx) => (
                <span key={idx} className={styles.interestTag}>
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.memberships && profile.memberships.length > 0 && (
          <div className={styles.profileSection}>
            <h3 className={styles.sectionTitle}>Memberships</h3>
            <div className={styles.membershipsList}>
              {profile.memberships.map((membership) => (
                <div key={membership.id} className={styles.membershipCard}>
                  <div className={styles.membershipHeader}>
                    <h4 className={styles.membershipOrgName}>
                      {membership.organization.fullName || membership.organization.name}
                    </h4>
                    <span className={styles.membershipKind}>
                      {membership.organization.kind}
                    </span>
                  </div>
                  <div className={styles.membershipDetails}>
                    <div className={styles.profileField}>
                      <span className={styles.fieldLabel}>Role:</span>
                      <span className={styles.fieldValue}>{membership.role.name}</span>
                    </div>
                    <div className={styles.profileField}>
                      <span className={styles.fieldLabel}>Joined:</span>
                      <span className={styles.fieldValue}>
                        {new Date(membership.joinedAt).toLocaleDateString()}
                      </span>
                    </div>
                    {membership.organization.orgSubscription && (
                      <div className={styles.profileField}>
                        <span className={styles.fieldLabel}>Subscription:</span>
                        <span className={`${styles.fieldValue} ${styles.subscriptionStatus} ${styles[`status-${membership.organization.orgSubscription.status.toLowerCase()}`]}`}>
                          {membership.organization.orgSubscription.status}
                        </span>
                      </div>
                    )}
                    {membership.role.roleScopes && membership.role.roleScopes.length > 0 && (
                      <div className={styles.profileField}>
                        <span className={styles.fieldLabel}>Scopes:</span>
                        <div className={styles.scopesList}>
                          {membership.role.roleScopes.map((rs, idx) => (
                            <span key={idx} className={styles.scopeTag}>
                              {rs.scope.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

