import { handleAuth, handleLogin, handleLogout, handleCallback } from '@auth0/nextjs-auth0';
import type { NextRequest } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ auth0?: string[] }> },
) {
  // Await params for Next.js 16 compatibility
  const resolvedParams = await params;
  
  // Extract screen_hint from the request URL
  const url = new URL(request.url);
  const screenHint = url.searchParams.get('screen_hint');
  
  // Create login handler with dynamic authorizationParams based on screen_hint
  const loginHandler = handleLogin({
    authorizationParams: {
      // Only include audience if it's set (for API access tokens)
      ...(process.env.AUTH0_AUDIENCE && { audience: process.env.AUTH0_AUDIENCE }),
      scope: 'openid profile email',
      // Explicitly set the connection to ensure unified login works
      connection: process.env.AUTH0_CONNECTION || 'Username-Password-Authentication',
      // Always force showing the login form (no auto-login)
      prompt: 'login',
      // Include screen_hint if provided (for signup flow)
      // This tells Auth0 to show the signup screen instead of login
      ...(screenHint === 'signup' && { screen_hint: 'signup' }),
    },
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

