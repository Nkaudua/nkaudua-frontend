import type { NextConfig } from 'next';

/* Until launch, the only public page is the coming-soon page: "/" shows it and
   every store page sends visitors back to it.
   To open the store, set LAUNCHED=true (in Vercel: Settings > Environment
   Variables) and redeploy.
   `next dev` always behaves as launched so the store can be built locally while
   the coming-soon page is live in production. Visit /coming-soon to see it. */
const launched = process.env.LAUNCHED === 'true' || process.env.NODE_ENV === 'development';

/* Secret preview: visiting /preview?key=<PREVIEW_KEY> sets a cookie that bypasses
   the coming-soon lock for that browser (see src/app/preview/route.ts). */
const previewKey = process.env.PREVIEW_KEY;
// The staging address always shows the store, with or without LAUNCHED.
const staging = { type: 'host' as const, value: 'staging-mich14.vercel.app' };
const locked = [staging, ...(previewKey ? [{ type: 'cookie' as const, key: 'nk_preview', value: previewKey }] : [])];

const nextConfig: NextConfig = {
  // Photos the admin uploads are served from Supabase Storage.
  images: { remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/product-images/**' }, { protocol: 'https', hostname: '**.nkaudua.com' }] },
  async rewrites() {
    return launched ? [] : { beforeFiles: [{ source: '/', destination: '/coming-soon', missing: locked }], afterFiles: [], fallback: [] };
  },
  async redirects() {
    /* First visit: the login page. Signed-in customers and people who chose "Continue as guest" (/guest) go straight in.
       Before launch this applies on the staging address only: the live address still shows coming-soon. */
    const entry = { source: '/', missing: [{ type: 'cookie' as const, key: 'nk_token' }, { type: 'cookie' as const, key: 'nk_guest' }], destination: '/login', permanent: false };
    if (launched) return [entry];
    return [
      { ...entry, has: [staging] },
      { source: '/:path((?!coming-soon|preview|order-status|_next|images|favicon\\.ico|icon\\.png|apple-icon\\.png).+)', destination: '/', permanent: false, missing: locked }];
  },
};

export default nextConfig;
