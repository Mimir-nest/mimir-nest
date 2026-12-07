import path from "path";
import { fileURLToPath } from "url";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
      {
        // The playground's static build; only /playground should be reachable from search.
        source: "/breakscale/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // WebContainers need cross-origin isolation; scoped to the IDE page only.
        // `credentialless` (not require-corp) so the Monaco CDN and avatars still load.
        source: "/arena/incident/:slug",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
        ],
      },
    ];
  },
  // The assistant route reads challenge metadata and tickets from the repo at runtime.
  outputFileTracingIncludes: {
    "/api/assistant": ["../../challenges/*/mimir.yaml", "../../challenges/*/tickets/*.md"],
  },
  // Ensure Next infers the monorepo workspace root correctly for tracing
  outputFileTracingRoot: path.resolve(__dirname, "..", ".."),
  devIndicators: false,
  experimental: {
    devtoolSegmentExplorer: false,
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "recharts",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-slot",
      "@radix-ui/react-select",
      "@radix-ui/react-tabs",
      "@radix-ui/react-popover",
      "@radix-ui/react-accordion",
      "sonner",
    ],
  },
  // Proxy /api/* to an external API only when `NEXT_PUBLIC_API_BASE_URL` is set.
  async rewrites() {
    const external = process.env.NEXT_PUBLIC_API_BASE_URL;
    return {
      // /playground is a static app in public/breakscale (see scripts/build-playground.mjs).
      beforeFiles: [{ source: "/playground", destination: "/breakscale/index.html" }],
      // Otherwise handle /api locally so server-side routes can read the JSON files
      afterFiles: external ? [{ source: "/api/:path*", destination: `${external}/api/:path*` }] : [],
    };
  },
  webpack(config) {
    // Resolve @shared to the monorepo shared package
    config.resolve.alias = {
      ...config.resolve.alias,
      "@shared": path.resolve(__dirname, "../../packages/shared/src"),
    };
    return config;
  },
  // Allow images from all origins for company logos
  images: {
    // Only hosts the app actually loads images from; a wildcard turns /_next/image into an open proxy.
    remotePatterns: [
      "unavatar.io",
      "www.google.com",
      "icons.duckduckgo.com",
      "avatars.githubusercontent.com",
    ].map((hostname) => ({ protocol: "https", hostname })),
  },
};

// `next dev` gets its own output folder. Sharing .next with `next build` let each one overwrite the
// other's files under a running server: 500s on every route and React hydration errors (#418/#423).
export default (phase) => ({
  ...nextConfig,
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
});
