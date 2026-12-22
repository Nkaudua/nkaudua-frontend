import { NextRequest, NextResponse } from 'next/server';

/* "Continue as guest" on the login page: remember the choice, so the home page stops sending this browser to /login. */
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL('/', request.url));
  res.cookies.set('nk_guest', '1', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  return res;
}
