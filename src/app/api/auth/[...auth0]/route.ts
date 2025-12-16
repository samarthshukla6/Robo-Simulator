import { handleAuth, handleLogin, handleLogout, handleCallback } from '@auth0/nextjs-auth0';
import type { NextRequest } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ auth0?: string[] }> },
) {
  // Await params for Next.js 16 compatibility
  const resolvedParams = await params;
  
  // Extract query parameters from the request URL
  const url = new URL(request.url);
  const screenHint = url.searchParams.get('screen_hint');
  const connection = url.searchParams.get('connection');
  const prompt = url.searchParams.get('prompt');
  
  // Determine which connection to use
  // Priority: URL connection param > env var > default
  const connectionToUse = connection || process.env.AUTH0_CONNECTION || 'Username-Password-Authentication';
  
  // Build authorization params dynamically
  const authorizationParams: Record<string, string> = {
    // Only include audience if it's set (for API access tokens)
    ...(process.env.AUTH0_AUDIENCE && { audience: process.env.AUTH0_AUDIENCE }),
    scope: 'openid profile email',
    connection: connectionToUse,
  };
  
  // Only add prompt=login for email/password authentication (not social logins)
  // Social logins should go directly to the provider
  if (!connection || connection === 'Username-Password-Authentication') {
    authorizationParams.prompt = prompt || 'login';
  }
  
  // Include screen_hint if provided (for signup flow)
  if (screenHint === 'signup') {
    authorizationParams.screen_hint = 'signup';
  }
  
  // Create login handler with dynamic authorizationParams
  const loginHandler = handleLogin({
    authorizationParams,
    returnTo: '/',
  });
  
  // Create auth handler with the dynamic login handler
  const authHandler = handleAuth({
    login: loginHandler,
    callback: handleCallback({
      // Callback will redirect to the returnTo URL from the login request
      // Default behavior redirects to root after successful authentication
    }),
    logout: handleLogout({
      returnTo: process.env.AUTH0_BASE_URL || 'http://localhost:3000',
    }),
  });
  
  return authHandler(request as NextRequest, { params: resolvedParams });
}

