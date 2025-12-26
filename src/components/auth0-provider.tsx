'use client';

import { Auth0Provider as CustomAuth0Provider } from '@/lib/auth0/auth0-context';
import { ReactNode } from 'react';

interface Auth0ProviderProps {
  children: ReactNode;
}

export function Auth0Provider({ children }: Auth0ProviderProps) {
  return <CustomAuth0Provider>{children}</CustomAuth0Provider>;
}
