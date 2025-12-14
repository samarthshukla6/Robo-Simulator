import { getSession } from '@auth0/nextjs-auth0';
import type { NextRequest } from 'next/server';

export async function getAuth0Session(request?: NextRequest) {
  // For API routes, use the standard getSession (not edge version)
  // It will work with Next.js 16's async cookies
  const session = await getSession();
  return session;
}

