import { NextRequest, NextResponse } from 'next/server';

/* Secret preview link: /preview?key=<PREVIEW_KEY>
   Sets a cookie that lets this browser see the store while the coming-soon
   page is live for everyone else. /preview?off=1 clears it. */
export function GET(request: NextRequest) {
  const key = process.env.PREVIEW_KEY;
  const url = request.nextUrl;
  const res = NextResponse.redirect(new URL('/', url));

  if (url.searchParams.get('off')) {
    res.cookies.delete('nk_preview');
    return res;
  }
  if (!key || url.searchParams.get('key') !== key) {
    return NextResponse.redirect(new URL('/', url));
  }
  res.cookies.set('nk_preview', key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
