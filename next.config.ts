import type { NextConfig } from "next";

// A preview with no database is the members' test copy. Only there, the site may
// show its own pages in a phone-sized frame (/test-door/phone).
const testCopy = process.env.VERCEL_ENV === "preview" && !process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // Only the members' test copy uses these. It loads the real database rules
  // from supabase/ into a small Postgres in memory. See src/lib/community/is-test-copy.ts.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/community/**": ["./supabase/**/*.sql", "./node_modules/@electric-sql/pglite/dist/**/*"],
    "/api/community/**": ["./supabase/**/*.sql", "./node_modules/@electric-sql/pglite/dist/**/*"],
    "/test-door": ["./supabase/**/*.sql", "./node_modules/@electric-sql/pglite/dist/**/*"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-DNS-Prefetch-Control", value: "on" },
        { key: "X-Frame-Options", value: testCopy ? "SAMEORIGIN" : "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://accounts.google.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data: blob: https: http:",
            "connect-src 'self' https://*.supabase.co https://api.stripe.com wss://*.supabase.co",
            `frame-src ${testCopy ? "'self' " : ""}https://js.stripe.com https://accounts.google.com https://www.facebook.com https://www.youtube.com https://youtube.com`,
          ].join("; "),
        },
      ],
    },
    {
      source: "/api/:path*",
      headers: [
        { key: "Cache-Control", value: "no-store, max-age=0" },
      ],
    },
  ],
};

export default nextConfig;
