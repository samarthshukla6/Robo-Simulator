'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { createAuth0Client, Auth0Client, User, RedirectLoginOptions, LogoutOptions, GetTokenSilentlyOptions } from '@auth0/auth0-spa-js';
import { useRouter } from 'next/navigation';
import { logger } from '@/lib/utils/logger';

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

  return <Auth0Context.Provider value={value}>{children}</Auth0Context.Provider>;
}

export function useAuth0(): Auth0ContextType {
  const context = useContext(Auth0Context);
  if (context === undefined) {
    throw new Error('useAuth0 must be used within an Auth0Provider');
  }
  return context;
}
