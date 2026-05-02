import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length === 0) {
    throw new Error('The environment variable JWT_SECRET is not set.');
  }
  return secret;
};

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const isAuthPage = req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/register');
  const isProtectedRoute = req.nextUrl.pathname.startsWith('/dashboard') || req.nextUrl.pathname.startsWith('/projects') || req.nextUrl.pathname === '/';

  if (isAuthPage && token) {
    try {
      const secret = new TextEncoder().encode(getJwtSecretKey());
      await jwtVerify(token, secret);
      return NextResponse.redirect(new URL('/dashboard', req.url));
    } catch (e) {
      // Invalid token, let them proceed to login
      const response = NextResponse.next();
      response.cookies.delete('token');
      return response;
    }
  }

  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (isProtectedRoute && token) {
    try {
      const secret = new TextEncoder().encode(getJwtSecretKey());
      await jwtVerify(token, secret);
    } catch (e) {
      // Token invalid
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('token');
      return response;
    }
  }

  // Redirect root to dashboard
  if (req.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/projects/:path*', '/login', '/register'],
};
