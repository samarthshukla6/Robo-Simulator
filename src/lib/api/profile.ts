/**
 * Profile API Service
 * Fetches user profile from the FastAPI backend
 */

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
  memberships: Membership[];
}

export interface Membership {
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

const PROFILE_API_BASE_URL = process.env.NEXT_PUBLIC_PROFILE_API_BASE_URL || 'https://devhub.getsolo.tech';

export async function fetchUserProfile(bearerToken: string): Promise<UserProfile> {
  const response = await fetch(`${PROFILE_API_BASE_URL}/api/v1/user/my-profile`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${bearerToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (response.status === 401) {
    throw new Error('Unauthorized: Invalid or expired token');
  }

  if (response.status === 404) {
    throw new Error('User profile not found');
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch profile: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data as UserProfile;
}


