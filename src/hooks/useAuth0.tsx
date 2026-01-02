/**
 * Auth0 Context and Hook for SPA SDK
 */

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Auth0Client, User } from '@auth0/auth0-spa-js';
import { getAuth0Client } from '@/lib/auth0-config';

interface Auth0ContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithRedirect: (options?: { connection?: string; screen_hint?: string; prompt?: string }) => Promise<void>;
  logout: (options?: { returnTo?: string }) => Promise<void>;
  getTokenSilently: (options?: { audience?: string }) => Promise<string>;
  error: Error | null;
}

const Auth0Context = createContext<Auth0ContextType | undefined>(undefined);

export function Auth0Provider({ children }: { children: ReactNode }) {
  const [auth0Client, setAuth0Client] = useState<Auth0Client | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;
    
    let isMounted = true;

    async function initAuth0() {
      try {
        const client = await getAuth0Client();
        if (!isMounted) return;

        setAuth0Client(client);

        // Check if we're returning from Auth0 (on callback route or with auth params)
        const isCallbackRoute = window.location.pathname === '/api/auth/callback';
        const query = window.location.search;
        const urlParams = new URLSearchParams(query);
        const code = urlParams.get('code');
        const state = urlParams.get('state');
        const hasCallbackParams = !!(code && state);
        
        if (isCallbackRoute || hasCallbackParams) {
          try {
            console.log('Handling Auth0 callback...', {
              pathname: window.location.pathname,
              search: window.location.search,
              fullUrl: window.location.href
            });
            
            // Check if we're already authenticated (callback might have been processed)
            const alreadyAuthenticated = await client.isAuthenticated();
            if (alreadyAuthenticated) {
              console.log('Already authenticated, skipping callback');
              const userData = await client.getUser();
              if (isMounted) {
                setUser(userData || null);
              }
            } else {
              // Handle the callback - let SDK auto-detect from window.location
              // Don't pass URL parameter as it should match exactly what's configured
              const result = await client.handleRedirectCallback();
              console.log('Callback handled successfully', result);
              
              // After handling callback, verify authentication and get the user
              const isAuthenticated = await client.isAuthenticated();
              console.log('Is authenticated after callback:', isAuthenticated);
              
              if (isAuthenticated) {
                const userData = await client.getUser();
                console.log('User data retrieved:', userData);
                if (isMounted) {
                  setUser(userData || null);
                }
              } else {
                console.warn('User not authenticated after callback');
              }
            }
            
            // Clean up the URL - remove query params
            const cleanUrl = window.location.origin + window.location.pathname;
            window.history.replaceState({}, document.title, cleanUrl);
          } catch (callbackError: any) {
            console.error('Error handling callback:', callbackError);
            
            // Try to extract error information from different possible structures
            let errorMessage = 'Callback handling failed';
            let errorCode = null;
            
            if (typeof callbackError === 'string') {
              errorMessage = callbackError;
            } else if (callbackError?.message) {
              errorMessage = callbackError.message;
            } else if (callbackError?.error_description) {
              errorMessage = callbackError.error_description;
            } else if (callbackError?.error) {
              errorMessage = callbackError.error;
              errorCode = callbackError.error;
            }
            
            // Log all available error properties
            console.error('Error details:', {
              message: errorMessage,
              error: callbackError?.error,
              error_description: callbackError?.error_description,
              errorCode: errorCode,
              name: callbackError?.name,
              stack: callbackError?.stack,
              allKeys: Object.keys(callbackError || {})
            });
            
            // Check for specific Auth0 error codes
            if (errorCode === 'unauthorized' || errorMessage.toLowerCase().includes('unauthorized')) {
              console.error('⚠️ UNAUTHORIZED ERROR - Check Auth0 Dashboard:');
              console.error('1. Application Type must be "Single Page Application (SPA)"');
              console.error('2. Token Endpoint Authentication Method must be "None"');
              console.error('3. Allowed Callback URLs must include:', window.location.origin + '/api/auth/callback');
              console.error('4. Current redirect_uri in config:', `${window.location.origin}/api/auth/callback`);
            }
            
            if (isMounted) {
              setError(new Error(errorMessage));
            }
          }
        } else {
          // Normal initialization - check if user is already authenticated
          const isAuthenticated = await client.isAuthenticated();
          if (isAuthenticated) {
            const userData = await client.getUser();
            if (isMounted) {
              setUser(userData || null);
            }
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('Auth0 initialization failed'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initAuth0();

    return () => {
      isMounted = false;
    };
  }, []);

  const loginWithRedirect = async (options?: { connection?: string; screen_hint?: string; prompt?: string }) => {
    if (!auth0Client) {
      const client = await getAuth0Client();
      setAuth0Client(client);
    }
    const client = auth0Client || await getAuth0Client();
    
    const authorizationParams: Record<string, string> = {};
    
    if (options?.connection) {
      authorizationParams.connection = options.connection;
    }
    
    if (options?.screen_hint) {
      authorizationParams.screen_hint = options.screen_hint;
    }
    
    if (options?.prompt) {
      authorizationParams.prompt = options.prompt;
    } else if (!options?.connection || options.connection === 'Username-Password-Authentication') {
      authorizationParams.prompt = 'login';
    }

    await client.loginWithRedirect({
      authorizationParams,
    });
  };

  const logout = async (options?: { returnTo?: string }) => {
    if (!auth0Client) return;
    
    const returnTo = options?.returnTo || process.env.NEXT_PUBLIC_AUTH0_BASE_URL || process.env.AUTH0_BASE_URL || window.location.origin;
    
    await auth0Client.logout({
      logoutParams: {
        returnTo,
      },
    });
  };

  const getTokenSilently = async (options?: { audience?: string }) => {
    if (!auth0Client) {
      const client = await getAuth0Client();
      setAuth0Client(client);
    }
    const client = auth0Client || await getAuth0Client();
    
    const audience = options?.audience || process.env.NEXT_PUBLIC_AUTH0_AUDIENCE || process.env.AUTH0_AUDIENCE;
    
    return await client.getTokenSilently({
      authorizationParams: audience ? { audience } : undefined,
    });
  };

  const value: Auth0ContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    loginWithRedirect,
    logout,
    getTokenSilently,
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

