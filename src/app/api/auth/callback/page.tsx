'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth0 } from '@/lib/auth0/auth0-context';
import { logger } from '@/lib/utils/logger';

/**
 * Auth0 Callback Page
 * This page handles the Auth0 callback directly at /api/auth/callback
 * The Auth0Provider will detect the callback parameters and process them
 */
export default function CallbackPage() {
  const router = useRouter();
  const { isLoading, isAuthenticated, error } = useAuth0();

  useEffect(() => {
    // Wait for the Auth0Provider to finish processing the callback
    if (!isLoading) {
      if (isAuthenticated) {
        // Successfully authenticated, redirect to home
        router.push('/');
      } else if (error) {
        // Authentication failed, redirect to login with error
        logger.error('Authentication error:', error);
        router.push('/login?error=auth_failed');
      } else {
        // No error but not authenticated - might still be processing
        // Give it a moment then check again
        setTimeout(() => {
          if (!isAuthenticated) {
            router.push('/login');
          }
        }, 1000);
      }
    }
  }, [isLoading, isAuthenticated, error, router]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div>
        <div>Processing authentication...</div>
        {error && <div style={{ color: 'red', marginTop: '10px' }}>Error: {error.message}</div>}
      </div>
    </div>
  );
}


