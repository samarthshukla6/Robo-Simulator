'use client';

import { useAuth0 } from '@/lib/auth0/auth0-context';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth0();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/');
    }
  }, [user, isLoading, router]);

  // Show nothing while checking or redirecting
  if (isLoading || user) {
    return null;
  }

  return <>{children}</>;
}
