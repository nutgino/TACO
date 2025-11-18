import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get('token')?.value;
  const secretKey = new TextEncoder().encode(process.env.JWT_SECRET!);

  // Allow logout route
  if (pathname === '/logout') {
    return NextResponse.next();
  }

  // When user already logged in → redirect login/register → dashboard
  if (pathname === '/login' || pathname === '/register') {
    if (token) {
      try {
        await jwtVerify(token, secretKey);
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch (err) {
        return NextResponse.redirect(new URL('/logout', request.url));
      }
    }
  }

  if (pathname === '/dashboard') {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/:path*',
};
