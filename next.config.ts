import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Files are uploaded from the browser straight to Supabase (lib/upload-client.ts),
      // so actions only get text. Kept high for local dev; Vercel caps requests at 4.5 MB anyway.
      bodySizeLimit: "50mb",
    },
    // src/proxy.ts runs on /admin, and the proxy buffers request bodies up to
    // 10 MB by default. Keep it equal to the limit above, or big uploads get cut off.
    proxyClientMaxBodySize: "50mb",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
