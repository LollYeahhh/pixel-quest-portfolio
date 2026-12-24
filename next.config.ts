import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Server Actions accept 1 MB by default; project screens and photos
      // can be up to 10 MB each and several are sent in one save.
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
