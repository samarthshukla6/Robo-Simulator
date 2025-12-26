'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { createAuth0Client, Auth0Client, User } from '@auth0/auth0-spa-js';
import { useRouter } from 'next/navigation';

interface Auth0ContextType {
  user: User | null | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithRedirect: (options?: any) => Promise<void>;
  logout: (options?: any) => Promise<void>;
  getAccessTokenSilently: (options?: any) => Promise<string>;
  error: Error | null;
}

const Auth0Context = createContext<Auth0ContextType | undefined>(undefined);

interface Auth0ProviderProps {
  children: ReactNode;
}

let auth0Client: Auth0Client | null = null;
let isHandlingCallback = false;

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
      // If it's not a valid URL, assume it's already a domain
      domain = issuerBaseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
    }
  }
  
  const clientId = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID || '';
  const audience = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE;
  const redirectUri = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  // Initialize Auth0Client
  useEffect(() => {
    if (!domain || !clientId) {
      console.error('Auth0 configuration is missing. Please set NEXT_PUBLIC_AUTH0_DOMAIN (or NEXT_PUBLIC_AUTH0_ISSUER_BASE_URL) and NEXT_PUBLIC_AUTH0_CLIENT_ID');
      setIsLoading(false);
      return;
    }

    const initAuth0 = async () => {
      try {
        // Create or reuse existing client instance
        if (!auth0Client) {
          auth0Client = await createAuth0Client({
            domain,
            clientId,
            authorizationParams: {
              redirect_uri: redirectUri,
              audience: audience,
              scope: 'openid profile email',
            },
            useRefreshTokens: true,
            cacheLocation: 'localstorage',
          });
        }

        // Check if we're handling a callback by checking URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const hasCode = urlParams.has('code');
        const hasState = urlParams.has('state');
        const hasError = urlParams.has('error');

        if (hasError) {
          // Handle error from Auth0
          const errorDescription = urlParams.get('error_description') || urlParams.get('error');
          console.error('Auth0 error:', errorDescription);
          setError(new Error(errorDescription || 'Authentication failed'));
          setUser(null);
          // Clean up URL
          router.replace(window.location.pathname);
        } else if (hasCode && hasState && !isHandlingCallback) {
          // We're handling a callback - set flag to prevent multiple attempts
          isHandlingCallback = true;
          
          // Log callback details for debugging
          const code = urlParams.get('code');
          const state = urlParams.get('state');
          console.log('Handling Auth0 callback:', {
            hasCode: !!code,
            hasState: !!state,
            redirectUri,
            domain,
            clientId: clientId.substring(0, 10) + '...',
          });
          
          try {
            // Use the SDK's method to check if we can handle the callback
            const appState = await auth0Client.handleRedirectCallback();
            
            console.log('Callback handled successfully');
            
            // Get user after successful callback
            const authenticatedUser = await auth0Client.getUser();
            setUser(authenticatedUser || null);
            
            // Clean up URL parameters and navigate
            const targetPath = appState?.appState?.returnTo || '/';
            router.replace(targetPath);
          } catch (callbackError: any) {
            console.error('Error handling redirect callback:', {
              error: callbackError,
              message: callbackError?.message,
              error_description: callbackError?.error_description,
              error_code: callbackError?.error,
              stack: callbackError?.stack,
            });
            
            // Log the full error details
            if (callbackError?.error_description) {
              console.error('Auth0 error description:', callbackError.error_description);
            }
            
            // If it's an unauthorized error, it might mean:
            // 1. The redirect_uri doesn't match what's in Auth0 dashboard
            // 2. The state doesn't match (already processed)
            // 3. The code has expired
            if (callbackError?.error === 'unauthorized' || callbackError?.message?.includes('Unauthorized')) {
              console.warn('Unauthorized error - possible causes:');
              console.warn('1. redirect_uri mismatch - check Auth0 dashboard');
              console.warn('2. Callback already processed');
              console.warn('3. Code expired');
              console.warn('Current redirect_uri:', redirectUri);
              console.warn('Make sure this EXACT URL is in Auth0 Allowed Callback URLs');
              
              // Clean up URL first
              router.replace(window.location.pathname);
              
              // Then check if user is authenticated (might have succeeded before error)
              try {
                const isAuthenticated = await auth0Client.isAuthenticated();
                if (isAuthenticated) {
                  console.log('User is authenticated despite callback error');
                  const authenticatedUser = await auth0Client.getUser();
                  setUser(authenticatedUser || null);
                } else {
                  console.warn('User is not authenticated');
                  setUser(null);
                  // Set a more helpful error message
                  setError(new Error(`Authentication failed: ${callbackError?.error_description || 'Unauthorized. Please check that your redirect_uri (${redirectUri}) exactly matches the one in your Auth0 dashboard.'}`));
                }
              } catch (checkError) {
                console.error('Error checking authentication status:', checkError);
                setUser(null);
                setError(new Error(`Authentication failed: ${callbackError?.error_description || 'Unauthorized'}`));
              }
            } else {
              setError(callbackError as Error);
              // Clean up URL
              router.replace(window.location.pathname);
              setUser(null);
            }
          } finally {
            // Reset flag after callback handling attempt
            isHandlingCallback = false;
          }
        } else {
          // Not a callback, check if user is already authenticated
          const isAuthenticated = await auth0Client.isAuthenticated();
          if (isAuthenticated) {
            const authenticatedUser = await auth0Client.getUser();
            setUser(authenticatedUser || null);
          } else {
            setUser(null);
          }
        }
      } catch (err) {
        console.error('Error initializing Auth0:', err);
        setError(err as Error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth0();
  }, [domain, clientId, audience, redirectUri, router]);

  const loginWithRedirect = async (options?: any) => {
    if (!auth0Client) {
      throw new Error('Auth0 client not initialized');
    }
    
    // Ensure redirect_uri is consistent with initialization
    const loginOptions = {
      ...options,
      authorizationParams: {
        ...options?.authorizationParams,
        redirect_uri: redirectUri, // Always use the same redirect_uri
      },
    };
    
    console.log('Initiating login with redirect:', {
      redirect_uri: redirectUri,
      connection: loginOptions?.authorizationParams?.connection,
    });
    
    await auth0Client.loginWithRedirect(loginOptions);
  };

  const logout = async (options?: any) => {
    if (!auth0Client) {
      throw new Error('Auth0 client not initialized');
    }
    setUser(null);
    await auth0Client.logout(options);
  };

  const getAccessTokenSilently = async (options?: any): Promise<string> => {
    if (!auth0Client) {
      throw new Error('Auth0 client not initialized');
    }
    const token = await auth0Client.getTokenSilently(options);
    return typeof token === 'string' ? token : token.access_token;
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

