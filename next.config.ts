import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Photos the admin uploads are served from Supabase Storage.
  images: { remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/product-images/**' }, { protocol: 'https', hostname: '**.nkaudua.com' }] },
  async redirects() {
    return [
      /* First visit: the loading screen and login page. Signed-in customers and people who chose "Continue as guest" (/guest) go straight in. */
      { source: '/', missing: [{ type: 'cookie' as const, key: 'nk_token' }, { type: 'cookie' as const, key: 'nk_guest' }], destination: '/login', permanent: false },
      // Old coming-soon and preview links still land somewhere useful.
      { source: '/coming-soon', destination: '/', permanent: false },
      { source: '/coming-soon/apply', destination: '/become-an-agent', permanent: false },
      { source: '/preview', destination: '/', permanent: false },
    ];
  },
};

export default nextConfig;
