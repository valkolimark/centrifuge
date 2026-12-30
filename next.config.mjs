import { withPayload } from '@payloadcms/next/withPayload'
import { securityHeaders, publicMeasurementHeaders, lpSecurityHeaders, campaignCspHeaders, noindexHeaders } from './src/lib/security-headers.mjs'
import { campaignPages } from './src/lib/campaign-pages.mjs'

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Every canonical URL on this site uses a trailing slash (nav, brand, service
  // paths). Making that the framework default keeps legacy 301s a single hop.
  trailingSlash: true,
  // Inline the (small) app CSS into the HTML to remove the render-blocking
  // stylesheet request (~820ms savings on FCP/LCP).
  // bodySizeLimit lifts the 1 MB Server Action default so photo-bearing form submissions
  // (FileUpload compresses to ≤1 MB each, up to 6) don't 413. The platform still caps the
  // request body, so the client also fails gracefully on oversized submissions.
  experimental: { inlineCss: true, serverActions: { bodySizeLimit: '8mb' } },
  // The content-migration/*.json snapshots are the fallback every content loader in
  // src/lib/content.ts reads when Payload is unreachable. Next's file tracing picked
  // them up for some route bundles but not others (the sitemap route traced zero of
  // them), which made the fallbacks build-time-only: during the 2026-07-24 Neon outage
  // the sitemap regenerated at runtime, found no JSON, and collapsed from 104 URLs to
  // 34. Include them explicitly so every route can read them at runtime too.
  outputFileTracingIncludes: {
    '/**': ['./content-migration/**/*.json'],
  },
  // The quote PDF pipeline (src/lib/quotes/pdf.tsx) uses headless Chrome. These packages have
  // dynamic requires / native binaries webpack can't bundle — keep them external so any server
  // graph that reaches sendQuote (e.g. the workspace "Send to Client" action) builds cleanly.
  serverExternalPackages: ['puppeteer-core', '@sparticuz/chromium'],
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [45, 60, 75],
    remotePatterns: [
      // Vercel Blob storage (Cycle 1+). Token-gated; public read URLs.
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
      // Client's existing media bucket (WP Offload Media). Public read; optimized
      // by next/image. Interim source until assets migrate into Payload media.
      { protocol: 'https', hostname: 'centrifuge-im.s3.amazonaws.com' },
      // YouTube video thumbnails (channel video posters).
      { protocol: 'https', hostname: 'i.ytimg.com' },
      // (inventory.centrifuge.com removed — all inventory photos migrated into Payload media/
      //  Vercel Blob; the host was retired to a /inventory/ redirect in the Phase-2 DNS cutover.)
    ],
  },
  async headers() {
    return [
      {
        // Everything except the static landing pages (/lp/), which carry their own CSP below.
        source: '/:path((?!lp/).*)',
        headers: securityHeaders,
      },
      {
        // Extend only public native pages with Google measurement endpoints.
        // Keep /admin, /api and both static landing-page policies unchanged.
        source: '/:path((?!lp/|lp$|admin/|admin$|api/|api$|_next/).*)',
        headers: publicMeasurementHeaders,
      },
      {
        // Static landing pages in public/lp/. The email campaign pages are open to search and AI crawlers.
        source: '/lp/:path*',
        headers: lpSecurityHeaders,
      },
      {
        // Overrides the CSP above on the email campaign pages so the Cognito script embed can render.
        source: `/lp/:page(${campaignPages.map((p) => p.slug).join('|')})/:path*`,
        headers: campaignCspHeaders,
      },
      {
        // The two ChatGPT Ads pages stay out of search: they repeat the main service pages.
        source: '/lp/:page(decanter-centrifuge-repair|basket-centrifuge-repair)/:path*',
        headers: noindexHeaders,
      },
    ]
  },
  async rewrites() {
    // Static, self-contained landing pages in public/lp/<slug>/index.html served at /lp/<slug>/.
    return {
      beforeFiles: [
        { source: '/lp/decanter-centrifuge-repair/', destination: '/lp/decanter-centrifuge-repair/index.html' },
        { source: '/lp/basket-centrifuge-repair/', destination: '/lp/basket-centrifuge-repair/index.html' },
        // 2027 repair email campaign: one page per email (CHANGELOG 2026-12-28).
        ...campaignPages.map(({ slug }) => ({
          source: `/lp/${slug}/`,
          destination: `/lp/${slug}/index.html`,
        })),
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  async redirects() {
    // Retired HubSpot/SiteGround subdomains → their equivalent on the main site. Each host is
    // added to the Vercel project and pointed at Vercel via DNS so these host redirects fire.
    const sub = (host, destination) => ({
      source: '/:path*',
      has: [{ type: 'host', value: host }],
      destination,
      permanent: true,
    })
    return [
      sub('inventory.centrifuge.com', 'https://centrifuge.com/inventory/'),
      sub('blog.centrifuge.com', 'https://centrifuge.com/resources/blog/'),
      sub('oem.centrifuge.com', 'https://centrifuge.com/brands/'),
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
