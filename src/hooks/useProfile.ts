import { useState, useCallback } from "react";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { logger } from "@/lib/utils/logger";

interface ProfileData {
  id: string;
  email: string;
  name: string;
  deleted: boolean;
  isOnboarded: boolean;
  lastLogin: string | null;
  status: string;
  authId: string;
  userName: string;
  userInterests: string[];
  emailVerified: boolean;
  memberships: Array<{
    id: string;
    joinedAt: string;
    invitedBy: string | null;
    role: {
      id: string;
      name: string;
      roleScopes: Array<{
        scope: {
          name: string;
        };
      }>;
    };
    organization: {
      id: string;
      name: string;
      fullName: string;
      kind: string;
      orgSubscription?: {
        id: string | null;
        status: string;
        endDate: string | null;
        priceId: string;
        subscription?: {
          id: string;
          title: string;
          prices: {
            yearly?: {
              amount: number;
              credits: number;
              currency: string;
              interval: string;
              stripePriceId: string;
              stripeSubscriptionId: string | null;
              isActive: boolean;
            };
            monthly?: {
              amount: number;
              credits: number;
              currency: string;
              interval: string;
              stripePriceId: string;
              stripeSubscriptionId: string | null;
              isActive: boolean;
            };
          };
        };
      };
    };
  }>;
}

export function useProfile() {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setError("User not authenticated");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Get the token using getAccessTokenSilently
      const accessToken = await getAccessTokenSilently();

      // Send token to our API route
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: accessToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch profile");
      }

      setProfile(data.profile);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      logger.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, getAccessTokenSilently]);

  return {
    profile,
    loading,
    error,
    fetchProfile,
    isAuthenticated,
  };
}
