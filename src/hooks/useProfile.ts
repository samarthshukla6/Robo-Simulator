import { useState, useEffect } from 'react';

interface ProfileMembership {
  id: string;
  joinedAt: string;
  invitedBy: string;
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
      id: string;
      status: string;
      endDate: string;
      priceId: string;
      subscription: {
        id: string;
        title: string;
        prices: {
          yearly?: {
            amount: number;
            credits: number;
            currency: string;
            interval: string;
            stripePriceId: string;
            stripeSubscriptionId: string;
            isActive: boolean;
          };
          monthly?: {
            amount: number;
            credits: number;
            currency: string;
            interval: string;
            stripePriceId: string;
            stripeSubscriptionId: string;
            isActive: boolean;
          };
        };
      };
    };
  };
}

export interface UserProfile {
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
  memberships: ProfileMembership[];
}

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/user/profile');
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to fetch profile: ${response.status}`);
      }
      
      const data = await response.json();
      setProfile(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch profile';
      setError(errorMessage);
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch is handled by the component using this hook

  return {
    profile,
    loading,
    error,
    fetchProfile,
    refetch: fetchProfile,
  };
}

