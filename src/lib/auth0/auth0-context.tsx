'use client';

import { createContext, useContext, useEffect, useState, useRef, useCallback, useMemo, ReactNode } from 'react';
import { createAuth0Client, Auth0Client, User, RedirectLoginOptions, LogoutOptions, GetTokenSilentlyOptions } from '@auth0/auth0-spa-js';
import { useRouter } from 'next/navigation';
import { logger } from '@/lib/utils/logger';
import { setLoginTimestamp, removeLoginTimestamp, getLoginTimestamp } from '@/lib/utils/storage';

interface Auth0ContextType {
  user: User | null | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithRedirect: (options?: RedirectLoginOptions) => Promise<void>;
  logout: (options?: LogoutOptions) => Promise<void>;
  getAccessTokenSilently: (options?: GetTokenSilentlyOptions) => Promise<string>;
  error: Error | null;
}

const Auth0Context = createContext<Auth0ContextType | undefined>(undefined);

interface Auth0ProviderProps {
  children: ReactNode;
}

let auth0Client: Auth0Client | null = null;

// Get timeout from env var, default to 30 seconds for testing
const getAutoLogoutTimeout = (): number => {
  if (typeof process === 'undefined') return 30000;
  const timeout = process.env.NEXT_PUBLIC_AUTO_LOGOUT_TIMEOUT_MS;
  if (!timeout) return 30000;
  const parsed = parseInt(timeout, 10);
  return Number.isNaN(parsed) ? 30000 : parsed;
};

// Internal component to handle auto-logout (needs to be inside the provider context)
function AutoLogoutHandler() {
  const { user, logout, isAuthenticated } = useAuth0();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pausedTimeRef = useRef<number | null>(null);
  const remainingTimeRef = useRef<number | null>(null);

  // Memoize timeout value to avoid recalculation
  const AUTO_LOGOUT_TIMEOUT_MS = useMemo(() => getAutoLogoutTimeout(), []);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pausedTimeRef.current = null;
    remainingTimeRef.current = null;
  }, []);

  const startTimer = useCallback((timeRemaining: number) => {
    clearTimer();
    
    if (typeof window === 'undefined') {
      return;
    }
    
    if (timeRemaining <= 0) {
      // Timeout already expired, logout immediately
      logger.log('Auto-logout: Session timeout expired, logging out');
      logout({ logoutParams: { returnTo: window.location.origin } });
      return;
    }

    remainingTimeRef.current = timeRemaining;
    timeoutRef.current = setTimeout(() => {
      logger.log('Auto-logout: Session timeout reached, logging out');
      logout({ logoutParams: { returnTo: window.location.origin } });
      clearTimer();
    }, timeRemaining);
  }, [clearTimer, logout]);

  const pauseTimer = useCallback(() => {
    if (timeoutRef.current && remainingTimeRef.current !== null) {
      clearTimeout(timeoutRef.current);
      pausedTimeRef.current = Date.now();
      timeoutRef.current = null;
    }
  }, []);

  // Helper function to recalculate and restart timer
  const recalculateAndStartTimer = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const currentLoginTimestamp = getLoginTimestamp();
    if (!currentLoginTimestamp) {
      return;
    }

    const currentElapsed = Date.now() - currentLoginTimestamp;
    const currentTimeRemaining = AUTO_LOGOUT_TIMEOUT_MS - currentElapsed;
    
    if (currentTimeRemaining > 0) {
      startTimer(currentTimeRemaining);
    } else {
      logger.log('Auto-logout: Session timeout expired, logging out');
      logout({ logoutParams: { returnTo: window.location.origin } });
      clearTimer();
    }
  }, [AUTO_LOGOUT_TIMEOUT_MS, startTimer, logout, clearTimer]);

  // Handle tab visibility changes
  const handleVisibilityChange = useCallback(() => {
    if (typeof document === 'undefined') return;
    
    if (document.hidden) {
      // Tab became inactive, pause timer
      pauseTimer();
    } else {
      // Tab became active, recalculate and resume
      recalculateAndStartTimer();
    }
  }, [pauseTimer, recalculateAndStartTimer]);

  // Handle window focus (additional check for edge cases)
  const handleFocus = useCallback(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    
    if (!document.hidden) {
      recalculateAndStartTimer();
    }
  }, [recalculateAndStartTimer]);

  // Initialize timer when user is authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) {
      clearTimer();
      return;
    }

    const loginTimestamp = getLoginTimestamp();
    if (!loginTimestamp) {
      // No login timestamp found, skip auto-logout
      return;
    }

    const elapsed = Date.now() - loginTimestamp;
    const timeRemaining = AUTO_LOGOUT_TIMEOUT_MS - elapsed;

    if (timeRemaining > 0) {
      startTimer(timeRemaining);
    } else {
      // Timeout already expired
      logger.log('Auto-logout: Session timeout already expired, logging out');
      logout({ logoutParams: { returnTo: window.location.origin } });
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleFocus);
    }

    return () => {
      clearTimer();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleFocus);
      }
    };
  }, [isAuthenticated, user, logout, AUTO_LOGOUT_TIMEOUT_MS, startTimer, clearTimer, handleVisibilityChange, handleFocus, pauseTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return null;
}

export function Auth0Provider({ children }: Auth0ProviderProps) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const router = useRouter();

  // Support both AUTH0_DOMAIN (just domain) and AUTH0_ISSUER_BASE_URL (full URL)
  const issuerBaseUrl = process.env.NEXT_PUBLIC_AUTH0_ISSUER_BASE_URL || '';
  const domainFromEnv = process.env.NEXT_PUBLIC_AUTH0_DOMAIN || '';
  
  // Extract domain from issuer URL if provided, otherwise use domain directly
  let domain = domainFromEnv;
  if (issuerBaseUrl && !domainFromEnv) {
    try {
      const url = new URL(issuerBaseUrl);
      domain = url.hostname;
    } catch {
      domain = issuerBaseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    }
  }
  
  const clientId = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID || '';
  const audience = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE;
  const redirectUri = typeof window !== 'undefined' 
    ? window.location.origin 
    : (process.env.NEXT_PUBLIC_AUTH0_BASE_URL || process.env.AUTH0_BASE_URL || 'http://localhost:3000');

  useEffect(() => {
    if (!domain || !clientId) {
      logger.error('Auth0 configuration is missing. Please set NEXT_PUBLIC_AUTH0_DOMAIN (or NEXT_PUBLIC_AUTH0_ISSUER_BASE_URL) and NEXT_PUBLIC_AUTH0_CLIENT_ID');
      setIsLoading(false);
      return;
    }

    const initAuth0 = async () => {
      try {
        if (!auth0Client) {
          auth0Client = await createAuth0Client({
            domain,
            clientId,
            authorizationParams: {
              redirect_uri: redirectUri,
              audience: audience,
              scope: 'openid profile email offline_access',
            },
            useRefreshTokens: true,
            cacheLocation: 'localstorage',
          });
        }

        const urlParams = new URLSearchParams(window.location.search);
        const hasCode = urlParams.has('code');
        const hasState = urlParams.has('state');
        const hasError = urlParams.has('error');

        if (hasError) {
          const errorDescription = urlParams.get('error_description') || urlParams.get('error');
          setError(new Error(errorDescription || 'Authentication failed'));
          setUser(null);
          router.replace(window.location.pathname);
        } else if (hasCode && hasState) {
          try {
            const appState = await auth0Client.handleRedirectCallback();
            const authenticatedUser = await auth0Client.getUser();
            setUser(authenticatedUser || null);
            // Store login timestamp for auto-logout
            if (authenticatedUser) {
              setLoginTimestamp();
            }
            const targetPath = appState?.appState?.returnTo || '/';
            router.replace(targetPath);
          } catch (callbackError: unknown) {
            logger.error('Error handling redirect callback:', callbackError);
            router.replace(window.location.pathname);
            
            // Check if user is authenticated despite the error
            try {
              const isAuthenticated = await auth0Client.isAuthenticated();
              if (isAuthenticated) {
                const authenticatedUser = await auth0Client.getUser();
                setUser(authenticatedUser || null);
                // Store login timestamp for auto-logout
                if (authenticatedUser) {
                  setLoginTimestamp();
                }
              } else {
                setUser(null);
                const errorMessage = callbackError && typeof callbackError === 'object' && 'error_description' in callbackError
                  ? String(callbackError.error_description)
                  : 'Authentication failed';
                setError(new Error(errorMessage));
              }
            } catch {
              setUser(null);
              setError(new Error('Authentication failed'));
            }
          }
        } else {
          const isAuthenticated = await auth0Client.isAuthenticated();
          if (isAuthenticated) {
            const authenticatedUser = await auth0Client.getUser();
            setUser(authenticatedUser || null);
            // Do NOT set login timestamp here - we're restoring from cache, not completing
            // a new login. Overwriting would reset the auto-logout clock on every page load.
          } else {
            setUser(null);
          }
        }
      } catch (err) {
        logger.error('Error initializing Auth0:', err);
        setError(err as Error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth0();
  }, [domain, clientId, audience, redirectUri, router]);

  // Store login timestamp when user becomes authenticated (handles cases where user state changes)
  // Only set if not already set to avoid overwriting on re-renders
  useEffect(() => {
    if (user && !isLoading && typeof window !== 'undefined') {
      const existingTimestamp = getLoginTimestamp();
      if (!existingTimestamp) {
        setLoginTimestamp();
      }
    }
  }, [user, isLoading]);

  const loginWithRedirect = async (options?: RedirectLoginOptions) => {
    if (!auth0Client) {
      throw new Error('Auth0 client not initialized');
    }
    
    await auth0Client.loginWithRedirect({
      ...options,
      authorizationParams: {
        ...options?.authorizationParams,
        redirect_uri: redirectUri,
      },
    });
  };

  const logout = async (options?: LogoutOptions) => {
    if (!auth0Client) {
      throw new Error('Auth0 client not initialized');
    }
    // Clear login timestamp on logout
    removeLoginTimestamp();
    setUser(null);
    await auth0Client.logout(options);
  };

  const getAccessTokenSilently = async (options?: GetTokenSilentlyOptions): Promise<string> => {
    if (!auth0Client) {
      throw new Error('Auth0 client not initialized');
    }
    const token = await auth0Client.getTokenSilently(options);
    if (typeof token === 'string') {
      return token;
    }
    if (token && typeof token === 'object') {
      const tokenObj = token as { access_token?: string };
      if (tokenObj.access_token) {
        return tokenObj.access_token;
      }
    }
    throw new Error('Failed to retrieve access token');
  };

  const value: Auth0ContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    loginWithRedirect,
    logout,
    getAccessTokenSilently,
    error,
  };

  return (
    <Auth0Context.Provider value={value}>
      <AutoLogoutHandler />
      {children}
    </Auth0Context.Provider>
  );
}

export function useAuth0(): Auth0ContextType {
  const context = useContext(Auth0Context);
  if (context === undefined) {
    throw new Error('useAuth0 must be used within an Auth0Provider');
  }
  return context;
}
