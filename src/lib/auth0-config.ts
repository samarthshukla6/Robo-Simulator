/**
 * Auth0 SPA SDK Configuration
 */

import { createAuth0Client, Auth0Client, Auth0ClientOptions } from '@auth0/auth0-spa-js';

let auth0Client: Auth0Client | null = null;

export async function getAuth0Client(): Promise<Auth0Client> {
  if (auth0Client) {
    return auth0Client;
  }

  // Extract domain from ISSUER_BASE_URL or use AUTH0_DOMAIN
  let domain = process.env.NEXT_PUBLIC_AUTH0_DOMAIN || '';
  if (!domain && process.env.AUTH0_ISSUER_BASE_URL) {
    const issuerUrl = process.env.AUTH0_ISSUER_BASE_URL;
    domain = issuerUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  const clientId = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID || process.env.AUTH0_CLIENT_ID || '';
  const audience = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE || process.env.AUTH0_AUDIENCE;
  const baseURL = process.env.NEXT_PUBLIC_AUTH0_BASE_URL || process.env.AUTH0_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

  if (!domain || !clientId) {
    throw new Error('Auth0 domain and client ID must be configured');
  }

  // Ensure baseURL doesn't have trailing slash
  const cleanBaseURL = baseURL.replace(/\/$/, '');
  
  const config: Auth0ClientOptions = {
    domain,
    clientId,
    authorizationParams: {
      redirect_uri: `${cleanBaseURL}/api/auth/callback`,
      audience: audience || undefined,
      scope: 'openid profile email',
    },
    cacheLocation: 'localstorage',
    useRefreshTokens: true,
  };
  
  console.log('Auth0 Config:', {
    domain,
    clientId: clientId.substring(0, 10) + '...',
    redirect_uri: config.authorizationParams.redirect_uri,
    audience: audience || 'not set'
  });

  auth0Client = await createAuth0Client(config);
  return auth0Client;
}

