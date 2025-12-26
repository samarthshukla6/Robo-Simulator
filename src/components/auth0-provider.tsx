'use client';

import { Auth0Provider as CustomAuth0Provider } from '@/lib/auth0/auth0-context';
import { ReactNode } from 'react';

export function Auth0Provider({ children }: { children: ReactNode }) {
  return <CustomAuth0Provider>{children}</CustomAuth0Provider>;
}
