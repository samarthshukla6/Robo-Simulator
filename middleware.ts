import { getSession } from '@auth0/nextjs-auth0/edge';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isOnRegister = pathname.startsWith('/register');
  const isOnLogin = pathname.startsWith('/login');
  const isOnAuthApi = pathname.startsWith('/api/auth');

  // Always allow auth API routes
  if (isOnAuthApi) {
    return NextResponse.next();
  }

  // For login/register pages, check if user is logged in
  if (isOnLogin || isOnRegister) {
    try {
      const response = NextResponse.next();
      const session = await getSession(request, response);
      
      // If user is logged in, redirect to home
      if (session?.user) {
        return NextResponse.redirect(new URL('/', request.url));
      }
      
      // User is not logged in, allow access to login/register pages
      return response;
    } catch (error) {
      // If session check fails, assume user is not logged in and allow access
      return NextResponse.next();
    }
  }

  // For all other routes, allow access
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

