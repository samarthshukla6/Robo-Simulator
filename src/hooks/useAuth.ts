/**
 * Hook for managing authentication state and query limits
 */

import { useEffect, useState } from "react";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { getGuestQueryCount, setGuestQueryCount, removeGuestQueryCount, getSigningUpFlag, removeSigningUpFlag, setHasSeenOnboarding } from "@/lib/utils/storage";
import { logger } from "@/lib/utils/logger";

const QUERY_LIMIT = 10;

export function useAuth() {
  const { user, isLoading: authLoading } = useAuth0();
  const [queryCount, setQueryCount] = useState(0);
  const [showOnboardingNotification, setShowOnboardingNotification] = useState(false);
  const [showQueryLimitNotification, setShowQueryLimitNotification] = useState(false);

  // Check for new signup and show onboarding notification
  useEffect(() => {
    if (authLoading) return;
    
    try {
      const isSigningUp = getSigningUpFlag();
      
      if (user && isSigningUp) {
        setShowOnboardingNotification(true);
        setHasSeenOnboarding();
        removeSigningUpFlag();
      }
    } catch (error) {
      logger.warn('sessionStorage not available:', error);
    }
  }, [user, authLoading]);

  // Load query count from localStorage for non-logged-in users
  useEffect(() => {
    if (authLoading) return;
    
    try {
      if (!user) {
        const storedCount = getGuestQueryCount();
        setQueryCount(storedCount);
      } else {
        removeGuestQueryCount();
        setQueryCount(0);
        setShowQueryLimitNotification(false);
      }
    } catch (error) {
      logger.warn('localStorage not available:', error);
    }
  }, [user, authLoading]);

  const isFeatureDisabled = !user && queryCount >= QUERY_LIMIT;

  // Show query limit notification when limit is reached
  useEffect(() => {
    if (!authLoading && !user && queryCount >= QUERY_LIMIT) {
      setShowQueryLimitNotification(true);
    }
  }, [queryCount, user, authLoading]);

  const incrementQueryCount = () => {
    if (!user) {
      const newCount = queryCount + 1;
      setQueryCount(newCount);
      setGuestQueryCount(newCount);
    }
  };

  return {
    user,
    authLoading,
    queryCount,
    isFeatureDisabled,
    showOnboardingNotification,
    setShowOnboardingNotification,
    showQueryLimitNotification,
    setShowQueryLimitNotification,
    incrementQueryCount,
  };
}

